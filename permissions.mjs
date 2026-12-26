// Discord Administrator bit. Keep this module dependency-free for permission tests.
export const ADMINISTRATOR=8n;
export function isAdministrator(guild,userId,permissions){
 if(!guild||!userId)return false;
 if(guild.ownerId===userId)return true;
 try{
  if(permissions&&typeof permissions.has==='function')return permissions.has(ADMINISTRATOR);
  const bits=BigInt(permissions?.bitfield??permissions??0);
  return (bits&ADMINISTRATOR)===ADMINISTRATOR;
 }catch{return false;}
}
export const interactionAdmin=i=>isAdministrator(i.guild,i.user?.id,i.memberPermissions??i.member?.permissions);
export async function guildAdmin(guild,userId){
 if(!guild||!userId)return false;
 if(guild.ownerId===userId)return true;
 // Force a fresh member lookup, especially for dashboard requests after a role change.
 const member=await guild.members?.fetch({user:userId,force:true}).catch(()=>null);
 return !!member&&isAdministrator(guild,userId,member.permissions);
}
export function oauthAdmin(guild,entry,userId){
 return !!guild&&guild.id===entry?.id&&isAdministrator(guild,userId,entry.permissions);
}
