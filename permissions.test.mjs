import test from 'node:test';
import assert from 'node:assert/strict';
import {isAdministrator,interactionAdmin,guildAdmin,oauthAdmin} from './permissions.mjs';

const guild={id:'guild-a',ownerId:'owner'};
test('only owner and the Administrator flag authorize administrator actions',()=>{
 assert.equal(isAdministrator(guild,'owner',0n),true);
 assert.equal(isAdministrator(guild,'admin',8n),true);
 assert.equal(isAdministrator(guild,'admin','40'),true);
 assert.equal(isAdministrator(guild,'moderator',32n),false);
 assert.equal(isAdministrator(guild,'member',0n),false);
 assert.equal(isAdministrator(guild,'member','invalid'),false);
});
test('interaction checks support actual Discord permissions object and reject non-admin',()=>{
 const perm={has:flag=>flag===8n};
 assert.equal(interactionAdmin({guild,user:{id:'admin'},memberPermissions:perm}),true);
 assert.equal(interactionAdmin({guild,user:{id:'member'},memberPermissions:{has:()=>false}}),false);
 assert.equal(interactionAdmin({user:{id:'admin'},memberPermissions:perm}),false);
});
test('OAuth guild access is scoped to matching guild and Administrator permission',()=>{
 assert.equal(oauthAdmin(guild,{id:'guild-a',permissions:'8'},'admin'),true);
 assert.equal(oauthAdmin(guild,{id:'guild-b',permissions:'8'},'admin'),false);
 assert.equal(oauthAdmin(guild,{id:'guild-a',owner:true,permissions:'0'},'member'),false);
 assert.equal(oauthAdmin(guild,{id:'guild-a',permissions:'0'},'owner'),true);
});
test('fresh dashboard permission check denies revoked or missing members',async()=>{
 let permissions=8n;
 const g={...guild,members:{fetch:async opts=>{assert.equal(opts.force,true);if(opts.user==='missing')throw Error('Not a member');return {permissions}}}};
 assert.equal(await guildAdmin(g,'admin'),true);
 permissions=0n;
 assert.equal(await guildAdmin(g,'admin'),false);
 assert.equal(await guildAdmin(g,'missing'),false);
 assert.equal(await guildAdmin(g,'owner'),true);
});
