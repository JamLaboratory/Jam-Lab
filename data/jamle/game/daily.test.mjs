import assert from 'node:assert/strict';
import data from './catalog.json' with { type: 'json' };
import {dailyPuzzle} from './daily.mjs';
import {firstLetter} from './first-letter.mjs';

assert.equal(firstLetter('The Beatles'),'B');
assert.equal(firstLetter('THE  Rolling Stones'),'R');
assert.equal(firstLetter('The Temptations'),'T');
assert.equal(firstLetter('The 1975'),'1');
assert.equal(firstLetter('Theater'),'T');

const ids=new Map(data.artists.map(a=>[a.id,a]));
assert.equal(ids.size,data.artists.length);
assert.equal(ids.size,954);
assert.equal(new Set(data.rotation).size,data.rotation.length);
assert.deepEqual(new Set(data.rotation),new Set(ids.keys()));
assert.equal(data.rotation[953],'jamle-oscarpeterson');
const peterson=ids.get('jamle-oscarpeterson');
assert.deepEqual([peterson.debutYear,peterson.studioAlbumCount,peterson.latestYear],[1952,110,2000]);
assert.equal(data.rotation[952],'jamle-charlieparker');
const parker=ids.get('jamle-charlieparker');
assert.deepEqual([parker.debutYear,parker.studioAlbumCount,parker.latestYear],[1949,12,1964]);
assert.equal(data.rotation[951],'jamle-billevans');
assert.equal(ids.get('jamle-billevans').latestYear,1980);
assert.equal(ids.get('jamle-billevans').studioAlbumCount,50);
assert.equal(data.rotation[0],'jamle-linkinpark');
assert.equal(dailyPuzzle(new Date('2026-12-17T05:59:59.999Z')).answer,'Linkin Park');
assert.equal(dailyPuzzle(new Date('2026-12-17T06:00:00Z')).answer,ids.get(data.rotation[1]).name);
assert.equal(dailyPuzzle(new Date(Date.UTC(2026,11,16+data.rotation.length,12))).answer,'Linkin Park');
assert.ok(data.rotation.length>=365);
let rock=0;
// Preserve the original 500/951 mix when appending new artists.
const originalLength=951;
for(const a of data.artists){
  assert.ok(Number.isInteger(a.monthlyListeners)&&a.monthlyListeners>0);
  assert.equal(new URL(a.listenerSource).protocol,'https:');
  assert.equal(new URL(a.albumSource).protocol,'https:');
  assert.ok(a.primaryGenre && a.subgenre && a.country);
}
for(const [i,id] of data.rotation.entries()){
  const a=ids.get(id);
  assert.ok(['rock-metal','other-genres'].includes(a.pool));
  if(a.pool==='rock-metal') rock++;
  if(i<originalLength) assert.ok(Math.abs(rock-(i+1)*500/originalLength)<=1);
  if(i===originalLength-1) assert.equal(rock,500);
  assert.ok(['wiki','list','review','mb'].includes(a.method));
  assert.ok(Number.isInteger(a.studioAlbumCount)&&Number.isInteger(a.debutYear)&&Number.isInteger(a.latestYear));
  assert.ok(a.debutYear>=1900&&a.latestYear>=a.debutYear&&a.latestYear<=2026&&a.studioAlbumCount>=1);
  const p=dailyPuzzle(new Date(Date.UTC(2026,11,16+i,12)));
  assert.equal(p.answer,a.name);
  assert.ok(p.accepts(a.name)&&!p.accepts(''));
  assert.deepEqual(Object.keys(p.reveal()),['date','debutYear','primaryGenre']);
  for(let j=0;j<7;j++) assert.equal(p.reveal(j).answer,undefined);
  assert.equal(p.reveal(7).answer,a.name);
  assert.equal(p.reveal(3).monthlyListeners,a.monthlyListeners);
  assert.equal(p.reveal(6).firstLetter,Array.from(a.name.startsWith('The ') ? a.name.slice(4) : a.name)[0]);
  if(a.name==='Metallica') assert.ok(p.accepts('Metallcia')&&!p.accepts('Megadeth'));
}
for(const [month,hour] of [[0,6],[6,5]]) {
  const midnight=Date.UTC(2027,month,2,hour);
  assert.notEqual(dailyPuzzle(new Date(midnight-1)).date,dailyPuzzle(new Date(midnight)).date);
}
console.log('Checked',ids.size,'artists and',data.rotation.length,'puzzles');
