import {levels,languages,normalizeAnswer} from './data.js';
export function safeSource(value){
 if(!value)return '';
 try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?url.href:'';}catch{return '';}
}
export function validateCustomWord(input){
 const value={word:String(input.word??'').trim(),translation:String(input.translation??'').trim(),lang:String(input.lang??''),level:String(input.level??''),example:String(input.example??'').trim(),source:String(input.source??'').trim()};
 const errors={};
 if(!value.word||value.word.length>200)errors.word='Enter a word or phrase: 1 to 200 characters.';
 if(!value.translation||value.translation.length>500)errors.translation='Add a translation: 1 to 500 characters.';
 if(!Object.hasOwn(languages,value.lang))errors.lang='Choose German or Slovak.';
 if(value.level&&!levels.includes(value.level))errors.level='Choose A1–B2 or “No level”.';
 if(value.example.length>1000)errors.example='The example must be no longer than 1000 characters.';
 if(value.source&&(value.source.length>2048||!safeSource(value.source)))errors.source='Enter a full http:// or https:// link without a login or password.';
 if(!errors.source)value.source=safeSource(value.source);
 return {value,errors};
}
export function sameWord(a,b){return a.lang===b.lang&&normalizeAnswer(a.word)===normalizeAnswer(b.word)&&normalizeAnswer(a.translation)===normalizeAnswer(b.translation);}
export function parseWordBackup(text){
 const data=JSON.parse(text);if(data?.format!=='lingua-words-v1'||!Array.isArray(data.words)||data.words.length>5000)throw Error('A Lingua vocabulary file is required (up to 5000 words).');
 return data.words.map(item=>{if(!item||typeof item!=='object')throw Error('The file contains an invalid card.');const {value,errors}=validateCustomWord(item);if(Object.keys(errors).length)throw Error('The file contains an invalid card: '+Object.values(errors)[0]);return value;});
}
