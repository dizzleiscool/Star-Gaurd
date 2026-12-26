import {getExtra,sendLog} from './moderation-plus.mjs';
export const domainMatches=(host,domain)=>host===domain||host.endsWith('.'+domain);
const duplicate=new Map();
export function additionalReason(m,cfg,now=Date.now()){
 const text=m.content.toLowerCase().normalize('NFKC');
 if(cfg.duplicate&&text.trim()){const key=m.guildId+':'+m.author.id,prev=duplicate.get(key)||[];const recent=prev.filter(x=>now-x.at<30000);recent.push({text,at:now});duplicate.set(key,recent.slice(-30));if(recent.filter(x=>x.text===text).length>=cfg.duplicateCount)return 'Duplicate message';}
 const hosts=(m.content.match(/https?:\/\/[^\s<>]+/gi)||[]).flatMap(u=>{try{return [new URL(u).hostname.toLowerCase()]}catch{return []}});
 if(hosts.some(h=>cfg.blockedDomains.some(d=>domainMatches(h,d))&&!cfg.allowedDomains.some(d=>domainMatches(h,d))))return 'Blocked domain';
 if(m.attachments.some(a=>cfg.blockedExtensions.includes((a.name||'').split('.').at(-1).toLowerCase())))return 'Blocked attachment';
 return null;
}
export function hasUnallowedLink(text,cfg){return (text.match(/https?:\/\/[^\s<>]+/gi)||[]).some(u=>{try{return !cfg.allowedDomains.some(d=>domainMatches(new URL(u).hostname.toLowerCase(),d))}catch{return true}});}
export function inviteBlocked(text,cfg){return [...text.matchAll(/(?:discord\.gg|discord\.com\/invite)\/([a-z0-9-]+)/gi)].some(x=>!cfg.allowedInvites.includes(x[1].toLowerCase()));}
export async function enforceRule(m,db,cfg,reason){const r=cfg.rules[reason];if(!r)return false;if(r.action==='delete')return true;const n=(await db.query("SELECT count(*)::int AS n FROM cases WHERE guild=$1 AND target=$2 AND action='automod' AND reason=$3 AND NOT revoked AND created>now()-$4*interval '1 day'",[m.guildId,m.author.id,reason,cfg.days])).rows[0].n;if(n<r.after)return true;if(r.action==='warn')await m.author.send('Star Guard warning: '+reason).catch(()=>{});else if(r.action==='timeout'&&m.member?.moderatable)await m.member.timeout(r.minutes*60000,reason);else if(r.action==='kick'&&m.member?.kickable)await m.member.kick(reason);else if(r.action==='ban'&&m.member?.bannable)await m.member.ban({reason});await sendLog(m.guild,db,'moderation',`AutoMod ${r.action}: ${m.author.id} — ${reason}`);return true;}
setInterval(()=>{for(const [k,v] of duplicate)if(v.at(-1)?.at<Date.now()-60000)duplicate.delete(k)},60000).unref();
