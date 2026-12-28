import test from 'node:test';
import assert from 'node:assert/strict';
import {addXp,dailyXp,rankFor,answerXp,achievements} from '../game.js';
test('XP accumulates, the daily counter resets and ranks advance',()=>{
 const state={};addXp(state,60,'2026-01-01');addXp(state,50,'2026-01-02');
 assert.equal(state.xp,110);assert.equal(dailyXp(state,'2026-01-02'),50);assert.equal(dailyXp(state,'2026-01-03'),0);
 assert.equal(rankFor(state.xp).level,2);assert.equal(rankFor(0).percent,0);assert.equal(rankFor(9999).next,null);
 assert.equal(answerXp(2),10);assert.equal(answerXp(3),15);
});
test('achievements unlock at their targets',()=>{
 const list=achievements({attempts:1,completed:[],saved:[],days:[],bestCombo:5});
 assert.deepEqual(list.map(a=>a.done),[true,true,false,false,false,false]);
});
