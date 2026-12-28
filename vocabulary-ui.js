import {languages,levels} from './data.js';
import {validateCustomWord,sameWord,parseWordBackup,safeSource} from './vocabulary.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createVocabularyUI({state,allWords,openModal,closeModal,persist,toast,onSaved}){
 let editing=null;
 function saveChange(change){
  const previous={customWords:[...state.customWords],saved:[...state.saved],reviews:{...state.reviews},lang:state.lang};
  change();if(!persist()){Object.assign(state,previous);throw Error('Could not save the changes. Check free space and browser permissions; you can export your current vocabulary.');}
 }
 function editor(id){
  editing=id?state.customWords.find(w=>w.id===id):null;if(id&&!editing)return;
  const w=editing||{word:'',translation:'',lang:state.lang,level:'',example:'',source:''};
  openModal(`<div class="eyebrow">PERSONAL VOCABULARY</div><h2>${editing?'Edit word':'Add your own word'}</h2><p>A word, expression or whole phrase from a book, video or conversation. You fill in the translation — there is no automatic translator here.</p><form id="custom-word-form" novalidate>
   <div class="field-grid"><label>Language<select name="lang">${Object.entries(languages).map(([id,l])=>`<option value="${id}" ${w.lang===id?'selected':''}>${l.name}</option>`).join('')}</select></label><label>Level<select name="level"><option value="">No level</option>${levels.map(l=>`<option ${w.level===l?'selected':''}>${l}</option>`).join('')}</select></label></div>
   <label>Word or expression *<input name="word" required maxlength="200" value="${esc(w.word)}" placeholder="For example: die Gelegenheit / príležitosť" autocomplete="off"></label>
   <label>Translation *<input name="translation" required maxlength="500" value="${esc(w.translation)}" placeholder="For example: opportunity" autocomplete="off"></label>
   <label>Example or note<textarea name="example" maxlength="1000" rows="3" placeholder="The sentence where you met the word">${esc(w.example)}</textarea></label>
   <label>Source link<input name="source" type="url" maxlength="2048" value="${esc(w.source)}" placeholder="https://…" inputmode="url"></label>
   <label class="checkbox-label"><input name="review" type="checkbox" ${!editing||state.saved.includes(w.id)?'checked':''}> Add to spaced repetition</label>
   <p class="scope-note">If you don’t know the level, leave “No level”. Words and progress are stored in this browser. Use export and import to move them to another device.</p>
   <div id="word-form-error" role="alert"></div><button class="primary full" type="submit">${editing?'Save changes':'Add word'}</button>
   ${editing?`<button class="text-button danger full" type="button" data-delete-word="${esc(w.id)}">Delete my card</button>`:''}
  </form>`);
 }
 function fail(message,field){const error=document.querySelector('#word-form-error');error.textContent=message;error.className='feedback error';const input=document.querySelector(`[name="${field}"]`);input?.setAttribute('aria-invalid','true');input?.focus();}
 function confirmDelete(id){const word=state.customWords.find(w=>w.id===id);if(!word)return;openModal(`<div class="eyebrow">PERSONAL VOCABULARY</div><h2>Delete the card?</h2><p>“${esc(word.word)}” and its review history will be deleted. Your other words stay.</p><button class="primary full" id="confirm-delete-word" data-word="${esc(id)}">Delete card</button><button class="outline full" data-edit-word="${esc(id)}">Keep it and go back</button>`);}
 function download(){
  if(!state.customWords.length){toast('Add your own words first');return;}
  const text=JSON.stringify({format:'lingua-words-v1',exportedAt:new Date().toISOString(),words:state.customWords.map(({word,translation,lang,level,example,source})=>({word,translation,lang,level,example,source}))},null,2);
  const url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='lingua-my-words.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='add-custom-word')editor();
  if(b.dataset.editWord)editor(b.dataset.editWord);
  if(b.dataset.deleteWord)confirmDelete(b.dataset.deleteWord);
  if(b.id==='confirm-delete-word'){const id=b.dataset.word;try{saveChange(()=>{state.customWords=state.customWords.filter(w=>w.id!==id);state.saved=state.saved.filter(saved=>saved!==id);delete state.reviews[id];});closeModal();toast('Card deleted');}catch(error){toast(error.message);}}
  if(b.id==='export-custom-words')download();
  if(b.id==='import-custom-words')document.querySelector('#word-import-file').click();
 });
 document.addEventListener('submit',e=>{
  if(e.target.id!=='custom-word-form')return;e.preventDefault();
  const form=e.target;form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  const data=Object.fromEntries(new FormData(form));const {value,errors}=validateCustomWord(data);
  if(Object.keys(errors).length){const [field,message]=Object.entries(errors)[0];fail(message,field);return;}
  if(state.customWords.some(w=>w.id!==editing?.id&&sameWord(w,value))){fail('You already have a card with this word and translation in this language. Find it with search or add a different meaning.','word');return;}
  const id=editing?.id||`custom-${crypto.randomUUID()}`;
  const changed=editing&&(editing.word!==value.word||editing.translation!==value.translation||editing.lang!==value.lang);
  const word={...value,id,custom:true};
  try{saveChange(()=>{
  if(editing)state.customWords=state.customWords.map(w=>w.id===id?word:w);else state.customWords.push(word);
  if(data.review==='on'){if(!state.saved.includes(id))state.saved.push(id);}else{state.saved=state.saved.filter(saved=>saved!==id);delete state.reviews[id];}
  if(changed)delete state.reviews[id];
  state.lang=value.lang;});}catch(error){fail(error.message,'word');return;}onSaved();closeModal();toast(editing?'Changes saved':'Word added to your vocabulary');editing=null;
 });
 document.addEventListener('change',async e=>{
  if(e.target.id!=='word-import-file')return;
  const input=e.target,file=input.files?.[0];if(!file)return;
  try{
   if(file.size>2*1024*1024)throw Error('The file is too large. The maximum is 2 MB.');
   const rows=parseWordBackup(await file.text());const merged=[...state.customWords];let added=0;
   for(const value of rows)if(!merged.some(w=>sameWord(w,value))){merged.push({...value,id:`custom-${crypto.randomUUID()}`,custom:true});added++;}
   const newWords=merged.slice(state.customWords.length);saveChange(()=>{state.customWords=merged;state.saved.push(...newWords.map(w=>w.id));});onSaved();toast(`Cards added: ${added}. Duplicates skipped.`);
  }catch(error){toast(error instanceof SyntaxError?'Could not read the JSON. Choose a Lingua vocabulary export.':error.message);}finally{input.value='';}
 });
 return {details(word){return `${word.example?`<blockquote class="word-example">${esc(word.example)}</blockquote>`:''}${safeSource(word.source)?`<a class="word-source" href="${esc(safeSource(word.source))}" target="_blank" rel="noopener noreferrer">Source · ${esc(new URL(word.source).hostname)} ↗</a>`:''}${word.custom?`<button class="text-button edit-word" data-edit-word="${esc(word.id)}">Edit</button>`:''}`;}};
}
