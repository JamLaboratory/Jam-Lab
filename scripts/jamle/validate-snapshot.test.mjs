import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, rmSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {popularityEligible,validateSnapshot,publishSnapshot} from './validate-snapshot.mjs';
const seed=JSON.parse(readFileSync(new URL('../../data/jamle/staging/2026-12-11.json',import.meta.url),'utf8'));
test('strict popularity thresholds and rank override',()=>{
  for(const [pool,n] of [['rock-metal',1000000],['other',10000000]]){
    assert.equal(popularityEligible({pool,monthlyListeners:n}),false);
    assert.equal(popularityEligible({pool,monthlyListeners:n+1}),true);
    assert.equal(popularityEligible({pool,monthlyListeners:0,worldRank:500}),true);
    assert.equal(popularityEligible({pool,monthlyListeners:0,worldRank:501}),false);
  }
});
test('reviewed seed and genre totals',()=>{
  assert.deepEqual(validateSnapshot(seed).counts,{total:3,eligible:3,rockMetal:2,other:1,excluded:0,pending:0});
});
test('reject duplicates, hold stale and unreviewed records, exclude zero studio albums',()=>{
  const s=structuredClone(seed);
  s.artists.push(structuredClone(s.artists[0]));
  assert.throws(()=>validateSnapshot(s),/Duplicate/);
  s.artists.pop();
  s.artists[0].listenerObservedDate='2026-12-01';
  s.artists[1].reviewStatus='pending';
  s.artists[2].studioAlbumCount=0;
  const r=validateSnapshot(s);
  assert.equal(r.counts.pending,2);
  assert.equal(r.counts.excluded,1);
});
test('partial snapshot cannot replace production; staging export is allowed',()=>{
  const dir=mkdtempSync(join(tmpdir(),'jamle-'));
  try{
    const output=join(dir,'active.json');
    assert.throws(()=>publishSnapshot(seed,output),/complete first-of-month/);
    assert.equal(existsSync(output),false);
    publishSnapshot(seed,output,{allowPartial:true});
    const original=readFileSync(output,'utf8');
    assert.throws(()=>publishSnapshot(seed,output),/complete first-of-month/);
    assert.equal(readFileSync(output,'utf8'),original);
  }finally{rmSync(dir,{recursive:true,force:true})}
});
