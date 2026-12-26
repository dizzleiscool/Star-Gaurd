import test from 'node:test';
import assert from 'node:assert/strict';
import {applicationForms,activeStates,nextState,staffAllowed,canAcknowledge,validateAnswers} from './application-flow.mjs';
test('three advertised choices and independent five-question forms',()=>{
 assert.deepEqual(Object.keys(applicationForms),['video','streamer','written']);
 assert.deepEqual(Object.values(applicationForms).map(f=>f.chance),[50,45,5]);
 for(const f of Object.values(applicationForms)){assert.equal(f.questions.length,5);for(const [id,label,placeholder] of f.questions){assert.ok(id.length<=100&&label.length<=45&&placeholder.length<=100);}}
 assert.notDeepEqual(applicationForms.video.questions,applicationForms.streamer.questions);
});
test('application must progress through interview and acknowledgment before acceptance',()=>{
 assert.equal(nextState('pending','accept'),null);
 assert.equal(nextState('pending','interview'),'interview');
 assert.equal(nextState('interview','accept'),'awaiting_rules');
 assert.equal(nextState('awaiting_rules','ack'),'accepted');
 assert.equal(nextState('accepted','ack'),null);
});
test('staff can deny from review or interview only',()=>{
 assert.equal(nextState('pending','deny'),'denied');
 assert.equal(nextState('interview','deny'),'denied');
 assert.equal(nextState('awaiting_rules','deny'),null);
 assert.equal(nextState('denied','interview'),null);
});
test('only configured role members other than the applicant can act as staff',()=>{
 assert.equal(staffAllowed(['reviewer'],['staff','reviewer'],'a','b'),true);
 assert.equal(staffAllowed(['admin'],['staff'],'a','b'),false);
 assert.equal(staffAllowed(['staff'],['staff'],'a','a'),false);
});
test('only applicant at acknowledgment stage can gain access',()=>{
 assert.equal(canAcknowledge('a','a','awaiting_rules'),true);
 assert.equal(canAcknowledge('b','a','awaiting_rules'),false);
 assert.equal(canAcknowledge('a','a','interview'),false);
 assert.equal(canAcknowledge('a','a','accepted'),false);
});
test('validate required responses, correct links, usernames and maximum lengths',()=>{
 const video={ign:'Player_1',video:'https://example.com/video',channel:'https://example.com/channel',why:'I enjoy SMPs',plans:'Weekly videos'};
 assert.equal(validateAnswers('video',video),true);
 assert.throws(()=>validateAnswers('video',{...video,video:'javascript:alert(1)'}));
 assert.throws(()=>validateAnswers('video',{...video,ign:'two words'}));
 assert.throws(()=>validateAnswers('video',{...video,why:''}));
 assert.throws(()=>validateAnswers('video',{...video,plans:'x'.repeat(701)}));
 assert.equal(validateAnswers('streamer',{ign:'Player',stream:'https://example.com/live',clip:'https://example.com/clip',schedule:'Weekly',why:'Community'}),true);
 assert.equal(validateAnswers('written',{ign:'Player',why:'Community',experience:'Prior SMP',plans:'Build',availability:'Weekends'}),true);
});
test('active states include rule acknowledgment and creation but not terminal decisions',()=>{
 assert.deepEqual(activeStates,['creating','pending','interview','awaiting_rules']);
});
