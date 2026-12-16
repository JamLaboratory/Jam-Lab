import assert from 'node:assert/strict';
import data from './catalog.json' with { type: 'json' };
import {dailyPuzzle} from './daily.mjs';
const ids=new Map(data.artists.map(a=>[a.id,a]));
assert.equal(ids.size,data.artists.length);
assert.equal(ids.size,957);
assert.equal(new Set(data.rotation).size,data.rotation.length);
assert.ok(data.rotation.length>=365 && data.rotation.length%2===0);
for(const a of data.artists){
  assert.ok(Number.isInteger(a.monthlyListeners)&&a.monthlyListeners>0);
  assert.equal(new URL(a.listenerSource).protocol,'https:');
  assert.equal(new URL(a.albumSource).protocol,'https:');
  assert.ok(a.primaryGenre && a.subgenre && a.country);
}
for(const [i,id] of data.rotation.entries()){
  const a=ids.get(id);
  assert.equal(a.pool,i%2?'other-genres':'rock-metal');
  assert.ok(a.monthlyListeners>(i%2?10000000:1000000));
  assert.ok(['wiki','list','review'].includes(a.method));
  assert.ok(a.debutYear>=1900&&a.latestYear>=a.debutYear&&a.latestYear<=2026&&a.studioAlbumCount>=1);
  const p=dailyPuzzle(new Date(Date.UTC(2026,11,16+i,12)));
  assert.equal(p.answer,a.name);
  assert.ok(p.accepts(a.name)&&!p.accepts(''));
  assert.deepEqual(Object.keys(p.reveal()),['date','debutYear','primaryGenre']);
  for(let j=0;j<7;j++) assert.equal(p.reveal(j).answer,undefined);
  assert.equal(p.reveal(7).answer,a.name);
  assert.equal(p.reveal(3).monthlyListeners,a.monthlyListeners);
  assert.equal(p.reveal(6).firstLetter,Array.from(a.name)[0]);
  if(a.name==='Metallica') assert.ok(p.accepts('Metallcia')&&!p.accepts('Megadeth'));
}
for(const [month,hour] of [[0,6],[6,5]]) {
  const midnight=Date.UTC(2027,month,2,hour);
  assert.notEqual(dailyPuzzle(new Date(midnight-1)).date,dailyPuzzle(new Date(midnight)).date);
}
console.log('Checked',ids.size,'artists and',data.rotation.length,'puzzles');
