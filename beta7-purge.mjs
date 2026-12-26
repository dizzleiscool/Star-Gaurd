import {SlashCommandBuilder,PermissionFlagsBits as P,ChannelType as C,MessageFlags} from 'discord.js';
import {guildAdmin,interactionAdmin} from './permissions.mjs';
import {parsePurge,purgeModes,isPurgeMatch,snowflake} from './beta7-policy.mjs';
import {addCase} from './moderation-plus.mjs';
const quiet={parse:[]};
const validChannel=c=>c&&[C.GuildText,C.GuildAnnouncement].includes(c.type)&&c.messages&&c.bulkDelete;
const active=new Set();
export async function initPurge(db){await db.query(`CREATE TABLE IF NOT EXISTS sg_purge_jobs(id bigserial PRIMARY KEY,guild text NOT NULL,channel text NOT NULL,actor text NOT NULL,config jsonb NOT NULL,status text NOT NULL DEFAULT 'queued',scanned integer DEFAULT 0,deleted integer DEFAULT 0,failed integer DEFAULT 0,detail text,created timestamptz DEFAULT now(),updated timestamptz DEFAULT now()); UPDATE sg_purge_jobs SET status='interrupted',detail='Bot restarted; start a new purge to continue' WHERE status IN ('queued','running');`);}
export async function queuePurge(g,db,actor,channel,opts,notify){
 const p=parsePurge(opts);if(!validChannel(channel)||channel.guild.id!==g.id)throw Error('Choose a server text or announcement channel');
 const member=await g.members.fetch({user:actor,force:true});if(!channel.permissionsFor(member)?.has(P.ManageMessages))throw Error('Manage Messages permission required in that channel');
 const me=await g.members.fetchMe();if(!channel.permissionsFor(me)?.has(P.ManageMessages|P.ReadMessageHistory|P.ViewChannel))throw Error('Bot needs View Channel, Read Message History, and Manage Messages');
 if(['before','after'].includes(p.mode)){await channel.messages.fetch(p.boundary).catch(()=>{throw Error('Boundary message must exist in the selected channel');});}
 const key=g.id+':'+channel.id;if(active.has(key))throw Error('A purge is already running in that channel');active.add(key);
 let job;try{job=(await db.query('INSERT INTO sg_purge_jobs(guild,channel,actor,config) VALUES($1,$2,$3,$4) RETURNING id',[g.id,channel.id,actor,p])).rows[0];}catch(e){active.delete(key);throw e;}
 void (async()=>{let scanned=0,deleted=0,failed=0,cursor=p.mode==='before'?p.boundary:undefined,status='completed',detail='Finished';let lastUpdate=0;
  const update=async()=>db.query('UPDATE sg_purge_jobs SET status=$2,scanned=$3,deleted=$4,failed=$5,detail=$6,updated=now() WHERE id=$1',[job.id,status,scanned,deleted,failed,detail]);
  try{status='running';await update();for(;;){
   const page=await channel.messages.fetch({limit:100,...(cursor?{before:cursor}:{})});if(!page.size)break;
   const sorted=[...page.values()].sort((a,b)=>BigInt(a.id)>BigInt(b.id)?-1:1);cursor=sorted.at(-1).id;scanned+=sorted.length;
   const matching=sorted.filter(m=>isPurgeMatch(m,p));const targets=p.limit==null?matching:matching.slice(0,Math.max(0,p.limit-deleted));
   const recent=targets.filter(m=>Date.now()-m.createdTimestamp<13.9*86400000),old=targets.filter(m=>!recent.includes(m));
   if(recent.length){const removed=await channel.bulkDelete(recent,true);deleted+=removed.size;failed+=recent.length-removed.size;}
   for(const m of old){try{await m.delete();deleted++;}catch(e){if(e.code!==10008){failed++;if(e.code===50013||e.code===50001)throw e;}}}
   if(Date.now()-lastUpdate>3000){lastUpdate=Date.now();await update();if(notify)await notify(`Purge #${job.id}: scanned ${scanned}, deleted ${deleted}, skipped/failed ${failed}`).catch(()=>{});}
   if(p.limit!==null&&deleted>=p.limit)break;if(p.mode==='after'&&BigInt(cursor)<=BigInt(p.boundary))break;if(page.size<100)break;
  }status=failed?'partial':'completed';detail=failed?'Some messages could not be deleted':'Finished';
  }catch(e){status='failed';detail=String(e.message).slice(0,300);}finally{active.delete(key);await update().catch(console.error);await addCase(db,g.id,channel.id,actor,'purge',`Job #${job.id}: ${status}, ${deleted} deleted, ${failed} failed`).catch(console.error);if(notify)await notify(`Purge #${job.id}: ${status}. Deleted ${deleted} messages, ${failed} failed. ${detail}`).catch(()=>{});}
 })();return job.id;
}
export function installPurge(commands){
 const prior=commands.findIndex(c=>c.name==='purge');if(prior>=0)commands.splice(prior,1);
 const c=new SlashCommandBuilder().setName('purge').setDescription('Advanced channel message cleanup').setDMPermission(false).setDefaultMemberPermissions(P.ManageMessages);
 for(const mode of purgeModes)c.addSubcommand(s=>{s.setName(mode).setDescription('Purge '+mode+' messages');
 if(!['all','before','after'].includes(mode))s.addIntegerOption(o=>o.setName('amount').setDescription('Maximum matching messages to delete').setMinValue(1).setMaxValue(10000).setRequired(true));
 if(mode==='user')s.addUserOption(o=>o.setName('member').setDescription('Message author').setRequired(true));
 if(['before','after'].includes(mode))s.addStringOption(o=>o.setName('message').setDescription('Boundary message ID (excluded)').setRequired(true));
 return s.addChannelOption(o=>o.setName('channel').setDescription('Target text channel').addChannelTypes(C.GuildText,C.GuildAnnouncement)).addBooleanOption(o=>o.setName('include_pinned').setDescription('Also delete pinned messages')).addStringOption(o=>o.setName('confirm').setDescription('Type PURGE for full/range/large deletions'));});
 c.addSubcommand(s=>s.setName('status').setDescription('View a purge job').addStringOption(o=>o.setName('id').setDescription('Job ID').setRequired(true)));commands.push(c);
 return async(i,db)=>{if(!i.isChatInputCommand()||i.commandName!=='purge')return false;const mode=i.options.getSubcommand();if(!interactionAdmin(i)&&!i.memberPermissions?.has(P.ManageMessages))throw Error('Manage Messages required');
 await i.deferReply({flags:MessageFlags.Ephemeral});
 if(mode==='status'){const a=(await db.query('SELECT * FROM sg_purge_jobs WHERE guild=$1 AND id::text=$2',[i.guildId,i.options.getString('id')])).rows[0];if(!a)throw Error('Job not found');if(!interactionAdmin(i)&&a.actor!==i.user.id)throw Error('You can only view your own purge jobs');await i.editReply({content:`Purge #${a.id}: ${a.status}, ${a.scanned} scanned, ${a.deleted} deleted, ${a.failed} failed. ${a.detail||''}`,allowedMentions:quiet});return true;}
 const id=await queuePurge(i.guild,db,i.user.id,i.options.getChannel('channel')||i.channel,{mode,amount:i.options.getInteger('amount'),member:i.options.getUser('member')?.id,boundary:i.options.getString('message'),includePinned:i.options.getBoolean('include_pinned'),confirm:i.options.getString('confirm')},content=>i.editReply({content,allowedMentions:quiet}));
 await i.editReply({content:`Purge #${id} started. Check progress with /purge status id:${id}.`,allowedMentions:quiet});return true;};
}
