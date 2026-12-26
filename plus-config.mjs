export const logKinds=['moderation','messages','joins','voice','roles','channels','nicknames','invites','dashboard','security'];
export const ruleKinds=['Spam','Mass mentions','Unauthorized invite','Blocked word','External link','Excessive caps','Emoji spam','Attachment','Mass ping','Combining marks','Duplicate message','Blocked domain','Blocked attachment'];
const list=(text,regex)=>{const a=[...new Set(String(text||'').split(/[\s,]+/).filter(Boolean).map(x=>x.toLowerCase()))];if(a.length>100||a.some(x=>!regex.test(x)))throw Error('Invalid list values');return a;};
const integer=(f,k,min,max)=>{const v=f.get(k),n=Number(v);if(!v||!Number.isInteger(n)||n<min||n>max)throw Error('Invalid '+k);return n;};
export function parsePlus(g,f){
 const patch={duplicate:f.has('duplicate'),duplicateCount:integer(f,'duplicateCount',2,10),days:integer(f,'days',1,90),appealCooldown:integer(f,'appealCooldown',1,168),quota:integer(f,'quota',0,1000),approval:f.has('approval'),developerConsent:f.has('developerConsent'),logs:{},rules:{}};
 for(const k of ['blockedDomains','allowedDomains'])patch[k]=list(f.get(k),/^[a-z0-9.-]{1,253}$/);
 patch.allowedInvites=list(f.get('allowedInvites'),/^[a-z0-9-]{1,32}$/);patch.blockedExtensions=list(f.get('blockedExtensions'),/^[a-z0-9]{1,12}$/);
 patch.blockedNames=list(f.get('blockedNames'),/^.{1,40}$/);
 for(const k of ['exemptRoles','exemptChannels','staffRoles'])patch[k]=list(f.get(k),/^\d{17,20}$/);
 for(const k of logKinds){const id=f.get('log_'+k);if(id&&![0,5].includes(g.channels.cache.get(id)?.type))throw Error('Invalid log channel');patch.logs[k]=id||null;}
 for(const k of ruleKinds){const a=f.get('rule_'+k);if(!['delete','warn','timeout','kick','ban'].includes(a))throw Error('Invalid filter action');patch.rules[k]={action:a,after:integer(f,'after_'+k,1,100),minutes:integer(f,'minutes_'+k,1,40320)};}
 return patch;
}
