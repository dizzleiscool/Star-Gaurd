import test from 'node:test';
import assert from 'node:assert/strict';
import {parseAutorole,boundedCount,messageMatches} from './mod-tools-policy.mjs';
const role='123456789012345678';
test('autorole supports humans and bots, deduplicates and validates role IDs',()=>{
 assert.deepEqual(parseAutorole('human',[role,role],true),{kind:'human',roles:[role],enabled:true});
 assert.deepEqual(parseAutorole('bot',[],false),{kind:'bot',roles:[],enabled:false});
 assert.throws(()=>parseAutorole('everyone',[role],true));assert.throws(()=>parseAutorole('bot',['bad'],true));assert.throws(()=>parseAutorole('human',Array(21).fill(role),true));
});
test('cleanup count is bounded and rejects fractional input',()=>{
 assert.equal(boundedCount('100'),100);assert.throws(()=>boundedCount('101'));assert.throws(()=>boundedCount('0'));assert.throws(()=>boundedCount('3.5'));
});
test('cleanup filters by author, bot and link',()=>{
 const m={author:{id:role,bot:false},content:'See https://example.com'};
 assert.equal(messageMatches(m,'member',role),true);assert.equal(messageMatches(m,'member','other'),false);assert.equal(messageMatches(m,'bots'),false);assert.equal(messageMatches(m,'links'),true);assert.equal(messageMatches({...m,content:'hello'},'links'),false);assert.throws(()=>messageMatches(m,'unknown'));
});
