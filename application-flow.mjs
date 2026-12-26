// Dependency-free application policy and state transitions.
export const applicationForms=Object.freeze({
 video:{label:'Video Application',chance:50,questions:[
  ['ign','Minecraft username','Your exact Java Edition username',false],
  ['video','Application video URL','A publicly accessible or unlisted video link',false],
  ['channel','YouTube / content channel URL','Link to your primary content channel',false],
  ['why','Why do you want to join?','Tell us what you would bring to the SMP',true],
  ['plans','What videos would you make?','Share your content plans and availability',true]
 ]},
 streamer:{label:'Streamer Application',chance:45,questions:[
  ['ign','Minecraft username','Your exact Java Edition username',false],
  ['stream','Streaming channel URL','Twitch, YouTube or another streaming channel',false],
  ['clip','VOD or clip URL','Give staff an example of your stream',false],
  ['schedule','Your streaming schedule','When and how often do you stream?',true],
  ['why','Why do you want to join?','Explain your goals and contribution to the SMP',true]
 ]},
 written:{label:'Written Application',chance:5,questions:[
  ['ign','Minecraft username','Your exact Java Edition username',false],
  ['why','Why do you want to join?','Explain why this SMP interests you',true],
  ['experience','Minecraft experience','Tell us about previous SMPs or projects',true],
  ['plans','What will you contribute?','Describe your goals, ideas and activity',true],
  ['availability','Availability and play style','How often can you play and how do you cooperate?',true]
 ]}
});
export const activeStates=['creating','pending','interview','awaiting_rules'];
export const transitions={pending:{deny:'denied',interview:'interview'},interview:{deny:'denied',accept:'awaiting_rules'},awaiting_rules:{ack:'accepted'}};
export const nextState=(state,action)=>transitions[state]?.[action]??null;
export const staffAllowed=(roles,configured,actor,applicant)=>actor!==applicant&&configured.some(id=>roles.includes(id));
export const canAcknowledge=(actor,applicant,state)=>actor===applicant&&nextState(state,'ack')==='accepted';
export const validLink=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}};
export function validateAnswers(type,answers){
 const form=applicationForms[type];if(!form)throw Error('Unknown application type');
 for(const [key,label] of form.questions){const v=answers[key];if(typeof v!=='string'||!v.trim()||v.length>700)throw Error('Missing or invalid '+label);if(['video','channel','stream','clip'].includes(key)&&!validLink(v.trim()))throw Error('Enter an accessible HTTP(S) link for '+label);}
 if(!/^[A-Za-z0-9_]{3,16}$/.test(answers.ign.trim()))throw Error('Enter a valid Minecraft Java username');
 return true;
}
