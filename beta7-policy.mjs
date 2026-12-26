export const purgeModes=['all','amount','user','bots','links','attachments','embeds','invites','before','after'];
export const snowflake=x=>typeof x==='string'&&/^\d{17,20}$/.test(x);
export function int(value,min,max){const n=Number(value);if(value===''||value==null||!Number.isInteger(n)||n<min||n>max)throw Error('Invalid number');return n;}
export function parsePurge(p){
 if(!purgeModes.includes(p.mode))throw Error('Unknown purge mode');
 if(p.mode==='user'&&!snowflake(p.member))throw Error('Valid member ID required');
 if(['before','after'].includes(p.mode)&&!snowflake(p.boundary))throw Error('Valid boundary message ID required');
 const limit=p.mode==='all'||['before','after'].includes(p.mode)?null:int(p.amount,1,10000);
 if((limit===null||limit>100)&&p.confirm!=='PURGE')throw Error('Type PURGE to confirm irreversible deletion');
 return {...p,limit,includePinned:!!p.includePinned};
}
export function isPurgeMatch(m,p){if(m.pinned&&!p.includePinned)return false;
 if(p.mode==='user')return m.author?.id===p.member;
 if(p.mode==='bots')return !!m.author?.bot;
 if(p.mode==='links')return /https?:\/\/\S+/i.test(m.content||'');
 if(p.mode==='invites')return /(?:discord\.gg|discord(?:app)?\.com\/invite)\//i.test(m.content||'');
 if(p.mode==='attachments')return m.attachments?.size>0;
 if(p.mode==='embeds')return m.embeds?.length>0;
 if(p.mode==='before')return BigInt(m.id)<BigInt(p.boundary);
 if(p.mode==='after')return BigInt(m.id)>BigInt(p.boundary);
 return true;
}
export const roleSelection=(selected,existing,limit,exclusive)=>{
 const unique=[...new Set(selected)];if(unique.length>(exclusive?1:limit))throw Error('Role selection exceeds the configured maximum');
 return {add:unique.filter(x=>!existing.includes(x)),remove:existing.filter(x=>!unique.includes(x))};
};
export function renderWelcome(template,data){return String(template).replace(/\{(user|username|server|count|age)\}/g,(_,k)=>String(data[k]??''));}
export function escapeHTML(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
