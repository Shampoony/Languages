import {confetti} from './fx.js';
import {examFor,gradeExam,sectionNames,rubrics} from './exam-data.js';
import {languages,levels,lessons} from './data.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='lingua-exams-v1';
const countWords=text=>(text.trim().match(/\S+/gu)||[]).length;
export function createExamUI({openModal,closeModal,toast,onPractice}){
 let store={drafts:{},results:{}};
 try{const parsed=JSON.parse(localStorage.getItem(key));if(parsed?.drafts&&parsed?.results)store=parsed;}catch{}
 let current=null,ticker=null;
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(store));}catch{toast('Could not save the test. Do not close the tab until you finish.');}};
 const stop=()=>{clearInterval(ticker);ticker=null;if('speechSynthesis' in window)speechSynthesis.cancel();};
 const remaining=()=>current?Math.max(0,Math.ceil((current.draft.endsAt-Date.now())/1000)):0;
 const clock=s=>`${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;
 function card(lang,level){
  const id=`${lang}-${level}`,history=store.results[id]||[],last=history.at(-1),draft=store.drafts[id];
  return `<article class="exam-card"><div><span class="pill">LEVEL FINISH ${level}</span><h3>Test yourself: ${level}</h3><p>24 tasks · reading and listening · writing and speaking practice</p><small>${draft?'You have a saved attempt':last?`Latest auto-check result: ${last.grade.percent}% · ${new Date(last.finishedAt).toLocaleDateString('en-GB')}`:'Practice format. Does not award a language certificate.'}</small></div><button class="primary" data-exam="${id}">${draft?'Continue test':'Final test'} ↗</button></article>`;
 }
 function intro(id){
  stop();const lang=id.slice(0,2),level=id.slice(3);const exam=examFor(lang,level),draft=store.drafts[id],last=(store.results[id]||[]).at(-1);current={exam,draft:null};
  const done=lessons.filter(l=>l.lang===lang&&l.level===level).length;
  openModal(`<div class="eyebrow">${languages[lang].flag} ${languages[lang].name} · LEVEL ${level}</div><h2>Final test ${level}</h2><p>After the ${done} lessons of this level: check how you understand and use the language. You can also take it early as a diagnostic.</p><div class="exam-outline"><div><strong>24 tasks</strong><span>8 grammar · 8 vocabulary · 4 reading · 4 listening</span></div><div><strong>${exam.minutes} minutes</strong><span>One shared timer, including writing and speaking practice</span></div><div><strong>Writing and speaking</strong><span>Saved separately; check them against the criteria with a teacher</span></div></div><p>This is an original practice format with some elements of language exams, not an official Goethe, telc or ECL mock. The auto-check threshold here: ≥70% overall and ≥50% in each section. These are the rules of this site, not of any particular exam.</p><p>Answers and explanations open only after you finish. Skipped questions count as mistakes. Closing the window does not stop the timer; the attempt is saved on this device. Listening needs a voice for ${languages[lang].native} in your browser. A transcript is available, but opening it turns listening into reading practice.</p>${draft?'<div class="lesson-note">You have an unfinished attempt. Continue it or start over; a new attempt will replace the current draft.</div>':''}<button class="primary full" id="exam-start">${draft?'Continue saved attempt':'Start test'}</button>${draft?'<button class="outline full" id="exam-restart">Start a new attempt</button>':''}${last?'<button class="outline full" id="exam-last-result">Latest result and review</button>':''}`);
 }
 function begin(fresh=false){
  const exam=current.exam;let draft=store.drafts[exam.id];
  if(fresh||!draft){draft={startedAt:Date.now(),endsAt:Date.now()+exam.minutes*60000,index:0,answers:{},writing:'',notes:'',writingRatings:{},speakingRatings:{},listened:false,transcript:false};store.drafts[exam.id]=draft;save();}
  current={exam,draft};
  if(remaining()===0){finish(true);return;}
  show();ticker=setInterval(()=>{if(!current?.draft)return;const timer=document.querySelector('#exam-clock');if(timer)timer.textContent=clock(remaining());if(remaining()===0)finish(true);},1000);
 }
 function show(){
  const {exam,draft}=current,i=draft.index,q=exam.questions[i],stage=i===24?'writing':i===25?'speaking':q.section;
  const sections=[...Object.keys(sectionNames),'writing','speaking'];
  const names={...sectionNames,writing:'Writing',speaking:'Speaking'};
  const buttons=sections.map(s=>{const index=s==='writing'?24:s==='speaking'?25:exam.questions.findIndex(q=>q.section===s);return `<button data-exam-index="${index}" class="${s===stage?'selected':''}">${names[s]}</button>`;}).join('');
  let body='';
  if(i<24){
   const passage=q.section==='reading'?`<div class="exam-passage" lang="${exam.lang}">${esc(exam.reading)}</div>`:q.section==='listening'?`<div class="audio-panel"><p>Listen to the message, then choose an answer. Browser speech synthesis is study audio, not a native speaker recording.</p><button class="outline" id="exam-listen">▶ Play</button> <button class="text-button" id="exam-stop-audio">Stop</button><span id="audio-status" role="status"></span><details id="exam-transcript" ${draft.transcript?'open':''}><summary>Show transcript (listening will not count)</summary><p lang="${exam.lang}">${esc(exam.listening)}</p></details></div>`:'';
   body=`${passage}<h3 class="exam-question">${i+1}. ${esc(q.prompt)}</h3><fieldset class="exam-options"><legend class="sr-only">Choose one answer</legend>${q.options.map((option,n)=>`<label><input type="radio" name="exam-answer" value="${esc(option)}" ${draft.answers[q.id]===option?'checked':''}><span>${esc(option)}</span></label>`).join('')}</fieldset><p class="scope-note">You can change your answer until you finish the test. The correct option is not shown yet.</p>`;
  }else{
   const writing=i===24,field=writing?'writing':'notes',ratings=writing?'writingRatings':'speakingRatings';
   body=`<h3>${writing?'Writing task':'Speaking practice'}</h3><div class="lesson-note">${esc(writing?exam.writing:exam.speaking)}</div><p>${writing?`Target: ${exam.minWords}–${exam.maxWords} words. Length is only one criterion; text quality is not graded automatically.`:'Speak aloud, then note your key points. No audio is recorded. For an independent assessment, do the task with a partner or teacher.'}</p><label class="written-label" for="exam-text">${writing?'Your text':'Key points and notes'}</label><textarea id="exam-text" data-exam-field="${field}" rows="8" lang="${exam.lang}" placeholder="${writing?'Write in the language you are learning':'Note down your answer plan'}">${esc(draft[field])}</textarea><p id="exam-word-count" class="scope-note">${writing?`Words: ${countWords(draft.writing)}`:'Notes are saved only in this browser'}</p><h4>Self-assessment · not part of the automatic score</h4><p class="scope-note">0 — not yet · 1 — partly · 2 — mostly · 3 — confidently. This is your own rating, not an examiner’s verdict.</p><div class="rubric-grid">${rubrics.map((text,j)=>`<label>${esc(text)}<select data-exam-rating="${ratings}" data-criterion="${j}" aria-label="${esc(text)}"><option value="">Not rated</option>${[0,1,2,3].map(n=>`<option value="${n}" ${draft[ratings][j]===n?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div>`;
  }
  openModal(`<div class="exam-top"><span class="eyebrow">${languages[exam.lang].flag} TEST ${exam.level}</span><span class="exam-timer">Time left <b id="exam-clock">${clock(remaining())}</b></span></div><div class="exam-section-tabs">${buttons}</div><div class="exercise-meta"><span>${names[stage]}</span><span>Answered: ${Object.keys(draft.answers).length} / 24</span></div><div class="progress-track"><i style="width:${Object.keys(draft.answers).length/24*100}%"></i></div>${body}<div class="exam-navigation"><button class="outline" data-exam-index="${Math.max(0,i-1)}" ${i===0?'disabled':''}>← Back</button>${i<25?`<button class="primary" data-exam-index="${i+1}">${i<23?'Next →':i===23?'To writing →':'To speaking →'}</button>`:''}<button class="text-button" id="exam-check-finish">Finish test</button></div>`);
 }
 function confirmFinish(){
  const {draft}=current;const missing=24-Object.keys(draft.answers).length;
  openModal(`<div class="eyebrow">CHECK BEFORE SUBMITTING</div><h2>Finish this attempt?</h2><p>Unanswered: <strong>${missing} of 24</strong>. Skipped questions get 0 points.</p><p>Writing: ${countWords(draft.writing)} words. Speaking notes: ${draft.notes.trim()?'saved':'not added'}. Self-assessment and writing do not confirm your language level.</p><button class="primary full" id="exam-submit">Finish and see the result</button><button class="outline full" id="exam-back">Back to the tasks</button>`);
 }
 function finish(timedOut=false){
  if(!current?.draft)return;stop();
  const {exam,draft}=current;const result={...draft,finishedAt:Date.now(),timedOut,grade:gradeExam(exam,draft.answers,draft)};
  store.results[exam.id]=[...(store.results[exam.id]||[]),result].slice(-10);delete store.drafts[exam.id];save();onPractice(Object.keys(draft.answers).length);current={exam,result};showResult();if(result.grade.objectivePassed)confetti();
 }
 function showResult(){
  const {exam,result}=current,g=result.grade;
  openModal(`<div class="eyebrow">${languages[exam.lang].flag} ${exam.level} · PRACTICE RESULT</div><h2>${g.percent}% <span class="result-subtitle">· ${g.correct} / ${g.total}</span></h2><p>${result.timedOut?'Time is up, the attempt was submitted automatically. ':''}${g.objectivePassed?'The automatic part is passed under this site’s rules.':'The automatic part is not passed yet.'} This does not confirm a CEFR level.</p><div class="exam-results">${Object.entries(g.sections).map(([name,s])=>`<div><span>${sectionNames[name]} ${name==='listening'&&!g.listeningValid?'<small>not checked by ear</small>':''}</span><strong>${s.correct}/${s.total} · ${s.percent}%</strong></div>`).join('')}</div>${!g.listeningValid?'<div class="lesson-note">Listening does not count: the audio was not played to the end or the transcript was opened. Your answers are saved as study practice.</div>':''}<h3>Writing and speaking</h3><p>Writing: ${countWords(result.writing)} words. Self-assessment filled in: ${Object.keys(result.writingRatings).length}/4 (writing), ${Object.keys(result.speakingRatings).length}/4 (speaking). An independent check <strong>has not been done</strong>. Discuss these tasks with a teacher.</p><button class="outline full" id="exam-export">Download work and review (.txt)</button><h3>Review of all tasks</h3><div class="exam-corrections">${exam.questions.map((q,i)=>{const correct=result.answers[q.id]===q.answer;return `<details><summary>${correct?'✓':'○'} ${i+1}. ${esc(q.prompt)}</summary><p>Your answer: ${esc(result.answers[q.id]||'no answer')}<br>Correct: <strong>${esc(q.answer)}</strong></p><p>${esc(q.explanation)}</p></details>`;}).join('')}</div><button class="primary full" id="exam-restart">New attempt</button><button class="outline full close-result">Back to lessons</button>`);
 }
 function download(){
  const {exam,result:r}=current;
  const text=[`Lingua · ${languages[exam.lang].name} ${exam.level}`,`Practice auto-check: ${r.grade.correct}/${r.grade.total} (${r.grade.percent}%)`,`This is not a CEFR certificate. Writing and speaking need an independent check.`,`Listening by ear: ${r.grade.listeningValid?'completed':'not confirmed'}`,'',...exam.questions.map((q,i)=>`${i+1}. ${q.prompt}\nAnswer: ${r.answers[q.id]||'skipped'}\nCorrect: ${q.answer}\n${q.explanation}`),'','Writing:',exam.writing,r.writing,'Writing self-assessment:',...rubrics.map((s,i)=>`${s}: ${r.writingRatings[i]??'not rated'}`),'','Speaking:',exam.speaking,r.notes,'Speaking self-assessment:',...rubrics.map((s,i)=>`${s}: ${r.speakingRatings[i]??'not rated'}`)].join('\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`lingua-${exam.id}-result.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.exam){intro(b.dataset.exam);return;}
  if(!current)return;
  if(b.id==='exam-start'){begin();return;}
  if(b.id==='exam-restart'){begin(true);return;}
  if(b.id==='exam-last-result'){current.result=store.results[current.exam.id].at(-1);showResult();return;}
  if(!current.draft){if(b.id==='exam-export')download();return;}
  if(b.dataset.examIndex!==undefined){current.draft.index=Number(b.dataset.examIndex);save();if('speechSynthesis'in window)speechSynthesis.cancel();show();return;}
  if(b.id==='exam-check-finish'){confirmFinish();return;}
  if(b.id==='exam-back'){show();return;}
  if(b.id==='exam-submit'){finish();return;}
  if(b.id==='exam-stop-audio'){if('speechSynthesis'in window)speechSynthesis.cancel();return;}
  if(b.id==='exam-listen'){
   const status=document.querySelector('#audio-status');
   if(!('speechSynthesis'in window)){status.textContent='Audio is not available; you can open the transcript to practise.';return;}
   const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith(current.exam.lang));
   if(!voice){status.textContent='No voice for this language is installed. Add one in your device settings or use the transcript.';return;}
   speechSynthesis.cancel();const owner=current;const u=new SpeechSynthesisUtterance(current.exam.listening);u.voice=voice;u.lang=voice.lang;u.rate=current.exam.level==='A1'?.8:.95;
   u.onstart=()=>{if(status.isConnected)status.textContent='Playing…';};
   u.onend=()=>{if(current!==owner)return;current.draft.listened=true;save();if(status.isConnected)status.textContent='Played to the end';};
   u.onerror=()=>{if(status.isConnected)status.textContent='Playback was interrupted. Listen again.';};speechSynthesis.speak(u);
  }
 });
 document.addEventListener('change',e=>{
  if(!current?.draft)return;const t=e.target;
  if(t.name==='exam-answer'){const q=current.exam.questions[current.draft.index];current.draft.answers[q.id]=t.value;save();const meta=document.querySelector('.exercise-meta span:last-child');if(meta)meta.textContent=`Answered: ${Object.keys(current.draft.answers).length} / 24`;const bar=document.querySelector('.progress-track i');if(bar)bar.style.width=`${Object.keys(current.draft.answers).length/24*100}%`;}
  if(t.dataset.examRating){const ratings=current.draft[t.dataset.examRating];if(t.value==='')delete ratings[t.dataset.criterion];else ratings[t.dataset.criterion]=Number(t.value);save();}
 });
 document.addEventListener('input',e=>{if(current?.draft&&e.target.dataset.examField){current.draft[e.target.dataset.examField]=e.target.value;save();if(e.target.dataset.examField==='writing')document.querySelector('#exam-word-count').textContent=`Words: ${countWords(e.target.value)}`;}});
 document.addEventListener('toggle',e=>{if(e.target.id==='exam-transcript'&&e.target.open&&current?.draft){current.draft.transcript=true;save();}},true);
 return {card,onClose(){stop();current=null;}};
}
