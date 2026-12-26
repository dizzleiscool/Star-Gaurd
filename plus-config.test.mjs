import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePlus,ruleKinds,logKinds} from './plus-config.mjs';
const g={channels:{cache:new Map([['1',{type:0}],['2',{type:2}]])}};
function input(){const f=new URLSearchParams({duplicateCount:'3',days:'7',appealCooldown:'24',quota:'0',blockedDomains:'example.org',allowedDomains:'good.example.org'});for(const k of ruleKinds){f.set('rule_'+k,'delete');f.set('after_'+k,'1');f.set('minutes_'+k,'5');}return f;}
test('valid custom filter and logging configuration',()=>{const f=input();f.set('log_moderation','1');const p=parsePlus(g,f);assert.equal(p.logs.moderation,'1');assert.equal(p.rules.Spam.action,'delete');assert.deepEqual(p.blockedDomains,['example.org']);});
test('reject invalid log channel types and out of range punishments',()=>{const f=input();f.set('log_voice','2');assert.throws(()=>parsePlus(g,f));f.delete('log_voice');f.set('minutes_Spam','999999');assert.throws(()=>parsePlus(g,f));});
test('reject undeclared action and malformed exemptions',()=>{const f=input();f.set('rule_Spam','execute');assert.throws(()=>parsePlus(g,f));f.set('rule_Spam','delete');f.set('exemptRoles','not-a-role');assert.throws(()=>parsePlus(g,f));});
