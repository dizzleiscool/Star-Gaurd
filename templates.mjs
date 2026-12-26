import {interactionAdmin} from "./permissions.mjs";
import {SlashCommandBuilder,ChannelType as C,PermissionFlagsBits as P} from 'discord.js';
const common={INFORMATION:'welcome rules announcements roles',COMMUNITY:'general introductions media suggestions',SUPPORT:'support information-help',STAFF:'staff-chat staff-logs'};
const definitions={
'creator-smp':['Creator SMP','applications creator-profiles collaborations recording-schedule','SMP Member,Content Creator','CREATOR LOUNGE'],
'public-minecraft':['Public Minecraft SMP','server-info server-status trading builds bug-reports','Player,Builder','MINECRAFT'],
'private-minecraft':['Private Minecraft SMP','applications whitelist-info season-planning','SMP Member','SMP ACCESS'],
'gaming':['Gaming Community','looking-for-group game-chat clips','Gamer','GAMING'],
'creator':['Content Creator','uploads content-ideas collaborations','Content Creator','CONTENT'],
'streaming':['Streaming Community','live-now clips stream-schedule','Streamer','STREAMS'],
'partnership':['Partnership Hub','partner-rules partner-requests partnerships','Partner','PARTNERSHIPS'],
'advertising':['Advertising Hub','ad-rules advertisements promotions','Advertiser','ADVERTISING'],
'business':['Business & Support','services faq customer-updates','Customer','BUSINESS'],
'general':['General Community','events polls off-topic','Member','SOCIAL'],
'esports':['Esports Team','roster scrims match-results','Player,Coach','TEAM'],
'development':['Development Community','projects code-help showcases','Developer','DEVELOPMENT'],
'mods':['Mod & Plugin Community','downloads releases bug-reports','Developer,Tester','PROJECTS'],
'store':['Digital Store','products purchase-info order-help','Customer','STORE'],
'recruitment':['Staff Recruitment','vacancies applications recruitment-info','Recruiter,Applicant','RECRUITMENT'],
'art':['Art & Design','portfolio commissions feedback','Artist','ART'],
'education':['Education & Study','resources study-help assignments','Student,Tutor','STUDY'],
'roleplay':['Roleplay Community','lore character-profiles roleplay','Roleplayer','ROLEPLAY'],
 tournament:['Tournament Hub','registration brackets results','Competitor','TOURNAMENT'],
 giveaway:['Giveaway Community','giveaways winners giveaway-rules','Participant','GIVEAWAYS'],
 anime:['Anime Community','anime-chat manga-chat recommendations','Anime Fan','ANIME'],
 music:['Music Community','music-chat recommendations original-music','Musician','MUSIC'],
 fan:['Fan Community','fan-art theories news','Fan','FANDOM'],
 friends:['Friends & Social','off-topic photos plans','Friend','SOCIAL'],
 custom:['Custom Server','projects discussion','Member','CUSTOM']};
export async function installTemplates(client,db,commands){
commands.push(new SlashCommandBuilder().setName('template').setDescription('Preview or apply server templates').setDMPermission(false).addStringOption(o=>o.setName('action').setDescription('Action').setRequired(true).addChoices(...['list','preview','setup'].map(x=>({name:x,value:x})))).addStringOption(o=>o.setName('type').setDescription('Template').addChoices(...Object.entries(definitions).map(([value,d])=>({name:d[0],value})))).addStringOption(o=>o.setName('confirm').setDescription('Type APPLY to confirm setup')).addStringOption(o=>o.setName('style').setDescription('Channel style').addChoices(...['modern','luxury','cosmic','minimal','professional','classic'].map(x=>({name:x,value:x})))));
return async i=>{if(!i.isChatInputCommand()||i.commandName!=='template')return false;const a=i.options.getString('action'),key=i.options.getString('type'),d=definitions[key];const reply=content=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});if(a==='list'){await reply(Object.entries(definitions).map(([k,v])=>`${v[0]} — ${k}`).join('\n'));return true;}if(!d){await reply('Choose a template.');return true;}if(key==='creator-smp'&&a==='setup'){await reply('Use /smp action:setup for the full Creator SMP template and its protected permissions.');return true;}const layout={...common,[d[3]]:d[1],VOICE:'General Lounge'};if(a==='preview'){await reply(`${d[0]}\nRoles: Staff, ${d[2]}\n`+Object.entries(layout).map(([k,v])=>`${k}: ${v}`).join('\n'));return true;}if(!interactionAdmin(i)||i.options.getString('confirm')!=='APPLY'){await reply('Administrator permission required. Preview first, then enter APPLY in confirm.');return true;}await i.deferReply({ephemeral:true});const g=i.guild;await g.channels.fetch();await g.roles.fetch();let created=0;const role=async name=>g.roles.cache.find(r=>r.name===name&&!r.managed&&r.id!==g.id)||await g.roles.create({name,permissions:[],reason:'Star Guard template'});const staff=await role('Staff');for(const n of d[2].split(','))await role(n);const style=i.options.getString('style')||'modern';const prefix={modern:'✦・',luxury:'✧・',cosmic:'🌌・',minimal:'',professional:'',classic:'『✦』'}[style];for(const [name,items] of Object.entries(layout)){const privateArea=name==='STAFF'||name==='SMP ACCESS'||name==='CREATOR LOUNGE'||name==='TEAM';const access=privateArea?(name==='STAFF'?staff:await role(d[2].split(',')[0])):null;const overwrites=access?[{id:g.id,deny:[P.ViewChannel]},{id:access.id,allow:[P.ViewChannel,P.SendMessages,P.Connect]},{id:client.user.id,allow:[P.ViewChannel,P.ManageChannels]}]:undefined;let cat=g.channels.cache.find(c=>c.type===C.GuildCategory&&c.name===name);if(!cat){cat=await g.channels.create({name,type:C.GuildCategory,permissionOverwrites:overwrites});created++;}else if(privateArea){continue;}for(const item of items.split(' ')){const n=prefix+item.toLowerCase();if(g.channels.cache.some(c=>c.parentId===cat.id&&c.name===n))continue;await g.channels.create({name:n,type:name==='VOICE'?C.GuildVoice:C.GuildText,parent:cat.id});created++;}}await i.editReply(`Template applied: ${d[0]}. Created ${created} channels/categories. Existing channels were not deleted. Configure verification and ticket panels separately.`);return true;};}
