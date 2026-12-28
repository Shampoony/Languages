// XP, ranks, daily goal and achievements. Pure functions, no DOM.
export const DAILY_GOAL=50;
export const ranks=[[0,'Curious Tourist'],[100,'Word Collector'],[300,'Phrase Explorer'],[700,'Conversation Starter'],[1500,'Story Teller'],[3000,'Language Hero']];
export const dayKey=(date=new Date())=>date.toLocaleDateString('sv-SE');
export function rankFor(xp){
 let i=0;while(i<ranks.length-1&&xp>=ranks[i+1][0])i++;
 const [from,name]=ranks[i],next=ranks[i+1];
 return {level:i+1,name,next:next?next[1]:null,left:next?next[0]-xp:0,percent:next?Math.round((xp-from)/(next[0]-from)*100):100};
}
export function answerXp(combo){return 10+(combo>=3?5:0);}
export function addXp(state,amount,today=dayKey()){
 if(state.daily?.date!==today)state.daily={date:today,xp:0};
 state.xp=(state.xp||0)+amount;state.daily.xp+=amount;
}
export function dailyXp(state,today=dayKey()){return state.daily?.date===today?state.daily.xp:0;}
export function achievements(state){
 return [
  ['🌱','First step','Answer one exercise',state.attempts,1],
  ['🔥','On fire','5 correct answers in a row',state.bestCombo||0,5],
  ['🎓','Graduate','Complete 1 lesson',state.completed.length,1],
  ['🏔️','Climber','Complete 8 lessons',state.completed.length,8],
  ['📚','Collector','Save 25 words to review',state.saved.length,25],
  ['🗓️','Regular','Practise on 7 days',state.days.length,7]
 ].map(([icon,name,goal,value,target])=>({icon,name,goal,value:Math.min(value,target),target,done:value>=target}));
}
