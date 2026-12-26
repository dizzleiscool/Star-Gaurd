export const validId=x=>typeof x==='string'&&/^\d{17,20}$/.test(x);
export const uniqueIds=ids=>[...new Set(ids.filter(validId))];
export const autoroleKinds=['human','bot'];
export function parseAutorole(kind,ids,enabled){
 if(!autoroleKinds.includes(kind))throw Error('Select human or bot roles');
 if(!Array.isArray(ids)||ids.length>20||ids.some(x=>!validId(x)))throw Error('Invalid autorole list (maximum 20 roles)');
 return {kind,roles:uniqueIds(ids),enabled:!!enabled};
}
export function boundedCount(raw,max=100){const n=Number(raw);if(!Number.isInteger(n)||n<1||n>max)throw Error('Invalid count');return n;}
export function messageMatches(m,mode,member){if(mode==='all')return true;if(mode==='member')return m.author?.id===member;if(mode==='bots')return !!m.author?.bot;if(mode==='links')return /https?:\/\/\S+/i.test(m.content||'');throw Error('Invalid message filter');}
