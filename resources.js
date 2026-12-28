import {levels,languages} from './data.js';
const common={
 de:{
  core:{name:'VHS-Lernportal · course by level',url:'https://www.vhs-lernportal.de/',cost:'Free · registration required',how:'In the catalogue choose Deutsch and your level. Work through the units in order, doing the listening, reading and writing tasks.'},
  dw:{name:'Deutsche Welle · Learn German',url:'https://learngerman.dw.com/',cost:'Free of charge',how:'For A1–B1 find Nicos Weg at your level. For B2 pick advanced material such as Top-Thema: listen, read and retell.'},
  grammar:{name:'Grammatik aktiv · Cornelsen',url:'https://www.cornelsen.de/',cost:'Paid textbook; check your library',how:'In the catalogue find Grammatik aktiv A1–B1 or B2–C1. Do the exercises by topic alongside your core course and check them with the answer key.'},
  books:{name:'Klett Sprachen · core textbook',url:'https://www.klett-sprachen.de/',cost:'Paid textbook; check your library',how:'A1–B1: Netzwerk neu at your level, Kursbuch + Übungsbuch and audio. B2: Aspekte neu B2, Lehrbuch + Arbeitsbuch. These are options for a core course, not just another word list.'},
  dictionary:{name:'DWDS · dictionary and examples',url:'https://www.dwds.de/',cost:'Free of charge',how:'Check meanings and examples. For a noun note the article and plural; for a verb, its government and a sentence of your own.'}
 },
 sk:{
  core:{name:'Slovake.eu · step-by-step online course',url:'https://slovake.eu/',cost:'Free · registration may be needed',how:'Choose the English interface and the course for your level. Go through the topics in order and do the exercises instead of only reading the explanations.'},
  beginner:{name:'E-Slovak · beginner courses',url:'https://www.e-slovak.sk/',cost:'Free materials available; terms depend on the course',how:'For A1–A2 open the beginner course catalogue. Self-study access and teacher-led courses may differ in dates and registration.'},
  books:{name:'Krížom-krážom · Studia Academica Slovaca',url:'https://fphil.uniba.sk/katedry-a-odborne-pracoviska/sas/',cost:'Paid textbooks; get materials and audio from the publisher',how:'In the textbook section find Krížom-krážom for your level: A1, A2, B1 or B2. Study with the textbook and workbook, using the audio and answer key if the edition has them.'},
  dictionary:{name:'JÚĽŠ SAV dictionary portal',url:'https://slovnik.juls.savba.sk/',cost:'Free of charge',how:'Check spelling, forms and meanings in the dictionaries of the Ľudovít Štúr Institute of Linguistics. Mind the context: the translation of a word is not always the translation of a whole phrase.'},
  media:{name:'STVR · radio and television',url:'https://www.stvr.sk/',cost:'Free materials available; access depends on the programme',how:'For B1–B2 choose short news items and interviews. First listen for the gist, then note key phrases and retell it. This is real speech, not a graded course.'}
 }
};
const goals={
 A1:['Introduce yourself and ask simple questions about a person.','Understand a short announcement, a menu and slow, familiar speech.','Write a short message and role-play a simple purchase.'],
 A2:['Handle typical situations in a shop, on a trip and at the doctor’s.','Understand short everyday texts and messages.','Describe past events and write a simple personal letter.'],
 B1:['Keep up a conversation on familiar topics and explain your plans.','Understand the main points of clear speech and connected text.','Write a connected letter, retell an event and justify an opinion.'],
 B2:['Discuss a complex topic, argue and respond to objections.','Understand the main argument of articles and extended speech.','Write a structured text with arguments and a conclusion.']
};
const cefr={name:'CEFR · skill descriptors',url:'https://www.coe.int/en/web/common-european-framework-reference-languages',cost:'Free of charge',how:'Compare your reading, listening, writing and speaking with the level descriptions. This is not an official mock exam or a certificate.'};
export function resourcesFor(lang,level){
 if(!languages[lang]||!levels.includes(level))throw Error('Unknown learning route');
 const c=common[lang];
 const exam=lang==='de'?{name:`Goethe-Zertifikat ${level} · official preparation`,url:'https://www.goethe.de/',cost:'Samples are free; the exam is paid separately',how:`On the site open “German language → Exams”, then Goethe-Zertifikat ${level} and its preparation section. Open the materials for ${level}; for A1 — Start Deutsch 1. Do the sample with the original timer and audio and check it with the key. For writing and speaking ask a teacher to assess you by the criteria of this exact exam.`}:level==='A1'?cefr:{name:`ECL · Slovak samples ${level}`,url:'https://eclexam.eu/sample-tests/',cost:'Samples are free; the exam is paid separately',how:`On the samples page choose Slovak / Slovakian and ${level}. Check that the level and format are in the current catalogue; do not treat a sample in another language as a Slovak one. Follow the instructions and discuss writing and speaking with a teacher.`};
 return {lang,level,goals:goals[level],steps:[
  {title:'1. Take a core course',description:'Choose one core course. A textbook or structured programme covers more topics than the introductory Lingua lessons.',links:lang==='de'?[c.core,c.books]:[c.core,c.books]},
  {title:'2. Consolidate and collect words',description:'After each topic add new words here with an example and a link. Review them and make your own sentences.',links:lang==='de'?[c.dw,c.grammar,c.dictionary]:['A1','A2'].includes(level)?[c.beginner,c.dictionary]:[c.media,c.dictionary]},
  {title:'3. Write and speak with feedback',description:`${level==='A1'?'Start with short messages and introductions.':level==='A2'?'Write everyday letters and role-play travel situations.':level==='B1'?'Write connected letters and discuss familiar topics with arguments.':'Write argumentative texts and discuss complex topics with counterarguments.'} Arrange a check with a teacher or partner; an automatic score does not replace a check of your speaking.`,links:[]},
  {title:'4. Check you are ready for the next step',description:'Take the Lingua practice test, then a sample of your chosen exam if one is available. Keep progressing in all four skills; a fixed number of lessons does not by itself mean a level is mastered.',links:[exam]}
 ]};
}
export function resourceLinkCount(){return Object.keys(languages).flatMap(lang=>levels.flatMap(level=>resourcesFor(lang,level).steps.flatMap(s=>s.links))).length;}
