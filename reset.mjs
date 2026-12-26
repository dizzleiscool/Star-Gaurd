import {interactionAdmin} from "./permissions.mjs";
import {SlashCommandBuilder,PermissionFlagsBits as P,ChannelType as C} from 'discord.js';
export function installReset(commands){
 const running=new Set();
 commands.push(new SlashCommandBuilder().setName('server').setDescription('Server management').setDMPermission(false).setDefaultMemberPermissions(P.Administrator).addSubcommand(s=>s.setName('reset').setDescription('Permanently delete server channels, categories and removable roles').addStringOption(o=>o.setName('confirm').setDescription('Type RESET to permanently delete channels and roles').setRequired(true))));
 return async i=>{
 if(!i.isChatInputCommand()||i.commandName!=='server'||i.options.getSubcommand()!=='reset')return false;
 const g=i.guild;
 if(!interactionAdmin(i)||i.options.getString('confirm')!=='RESET'){await i.reply({content:'Administrator permission required. Type RESET in the confirm option. This permanently deletes channel history and removable roles.',ephemeral:true});return true;}
 if(running.has(g.id)){await i.reply({content:'A reset is already running.',ephemeral:true});return true;}
 running.add(g.id);
 try{
 await i.deferReply({ephemeral:true});
 const me=await g.members.fetchMe();
 if(!me.permissions.has(P.Administrator)){await i.editReply('Star Guard needs Administrator permission before resetting. Nothing deleted.');return true;}
 const channels=[...(await g.channels.fetch()).values()].filter(Boolean);
 const roles=[...(await g.roles.fetch()).values()].filter(r=>r.id!==g.id);
 const removable=roles.filter(r=>!r.managed&&r.editable&&!me.roles.cache.has(r.id));
 const reason=`Star Guard reset requested by server administrator ${i.user.id}`;
 let deletedChannels=0,deletedRoles=0,failed=0;
 // Keep the invocation channel until last so progress can be reported.
 const ordered=channels.sort((a,b)=>Number(a.id===i.channelId)-Number(b.id===i.channelId)||Number(a.type===C.GuildCategory)-Number(b.type===C.GuildCategory));
 for(const ch of ordered){if(ch.id===i.channelId)continue;try{await ch.delete(reason);deletedChannels++;}catch(e){failed++;console.error('Reset channel',ch.id,e.message);}}
 for(const role of removable.sort((a,b)=>a.position-b.position)){try{await role.delete(reason);deletedRoles++;}catch(e){failed++;console.error('Reset role',role.id,e.message);}}
 const last=ordered.find(ch=>ch.id===i.channelId);
 const summary=`Reset: ${deletedChannels} channels/categories and ${deletedRoles} roles deleted; ${roles.length-removable.length} protected roles retained; ${failed} failures so far. ${last?'The current channel will now be deleted.':''}`;
 await i.editReply(summary).catch(()=>{});
 if(last){try{await last.delete(reason);deletedChannels++;}catch(e){failed++;console.error('Reset channel',last.id,e.message);await i.editReply('Could not delete the current channel. '+summary).catch(()=>{});}}
 console.log(`Reset ${g.id}: ${deletedChannels} channels, ${deletedRoles} roles, ${failed} failures`);
 }finally{running.delete(g.id);}
 return true;
 };
}
