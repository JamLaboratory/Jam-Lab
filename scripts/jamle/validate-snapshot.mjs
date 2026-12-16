// Jamle V1.1: validate a complete, source-authorized snapshot before scheduling.
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const rules = Object.freeze({
  rockMetalMinimum: 1_000_000, otherMinimum: 10_000_000,
  topRank: 500, repeatDays: 365, rockMetalShare: 0.5,
  timeZone: 'America/Chicago', refreshDay: 1
});
const nonempty = v => typeof v === 'string' && v.trim().length > 0;
const integer = v => Number.isSafeInteger(v);
const url = v => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };
const validDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
const fold = s => s.normalize('NFKC').trim().toLowerCase();
export function popularityEligible(a) {
  return (integer(a.worldRank) && a.worldRank >= 1 && a.worldRank <= rules.topRank)
    || (integer(a.monthlyListeners) && a.monthlyListeners > (a.pool === 'rock-metal' ? rules.rockMetalMinimum : rules.otherMinimum));
}
export function validateSnapshot(s) {
  if (!s || s.schemaVersion !== 1 || !validDate(s.snapshotDate) || !['partial','complete'].includes(s.coverage) || !Array.isArray(s.artists)) throw Error('Invalid snapshot envelope');
  const ids = new Set(), names = new Set(), ranks = new Set();
  const eligible = [], excluded = [], pending = [];
  for (const a of s.artists) {
    if (!a || !nonempty(a.id) || !nonempty(a.name)) throw Error('Every artist needs a stable ID and name');
    if (ids.has(a.id) || names.has(fold(a.name))) throw Error('Duplicate or ambiguous artist: '+a.name);
    ids.add(a.id); names.add(fold(a.name));
    if (a.worldRank != null) {
      if (!integer(a.worldRank) || a.worldRank < 1 || ranks.has(a.worldRank)) throw Error('Invalid or duplicate worldwide rank: '+a.name);
      ranks.add(a.worldRank);
    }
    const observed = a.listenerObservedDate ?? s.snapshotDate;
    const countOK = integer(a.monthlyListeners) && a.monthlyListeners >= 0;
    const datesOK = validDate(observed) && observed <= s.snapshotDate && Date.parse(s.snapshotDate)-Date.parse(observed)<= 86400000;
    const sourcesOK = url(a.listenerSource) && Array.isArray(a.metadataSources) && a.metadataSources.length >= 1 && a.metadataSources.every(url);
    const classificationOK = ['rock-metal','other'].includes(a.pool) && nonempty(a.primaryGenre) && nonempty(a.subgenre) && fold(a.primaryGenre)!==fold(a.subgenre);
    const albumsOK = integer(a.studioAlbumCount) && a.studioAlbumCount >= 0 &&
      (a.studioAlbumCount===0 || (integer(a.debutYear) && integer(a.latestYear) && a.debutYear>=1900 && a.latestYear>=a.debutYear && a.latestYear<=Number(s.snapshotDate.slice(0,4))));
    const aliasesOK = Array.isArray(a.aliases) && a.aliases.every(nonempty);
    if (a.reviewStatus!=='reviewed' || !countOK || !datesOK || !sourcesOK || !classificationOK || !albumsOK || !aliasesOK || !nonempty(a.country)) {
      pending.push(a.id); continue;
    }
    if (!popularityEligible(a) || a.studioAlbumCount===0) { excluded.push(a.id); continue; }
    eligible.push({...a, listenerObservedDate:observed, firstLetter:a.name.replace(/^the\s+/i,'').trim().charAt(0).toUpperCase()});
  }
  const rockMetal=eligible.filter(a=>a.pool==='rock-metal').length;
  return {schemaVersion:1,snapshotDate:s.snapshotDate,coverage:s.coverage,counts:{total:s.artists.length,eligible:eligible.length,rockMetal,other:eligible.length-rockMetal,excluded:excluded.length,pending:pending.length},eligible,excluded,pending};
}
export function publishSnapshot(input,output,{allowPartial=false}={}) {
  const result=validateSnapshot(input);
  if (!allowPartial) {
    if (input.coverage!=='complete' || input.snapshotDate.slice(8)!=='01' || input.artists.length===0) throw Error('Production needs a complete first-of-month snapshot');
    if (result.pending.length) throw Error('Unresolved artist records: '+result.pending.length);
    if (result.counts.rockMetal<183 || result.counts.other<183) throw Error('Not enough eligible artists to maintain 365-day cooldown and 50/50 mix');
    if (!nonempty(input.coverageEvidence) || !nonempty(input.sourcePermission)) throw Error('Document source coverage and permission before promotion');
    if (existsSync(output)) {
      const old=JSON.parse(readFileSync(output,'utf8'));
      if (old.snapshotDate>=result.snapshotDate) throw Error('Snapshot must be newer than active data');
    }
  }
  const tmp=output+'.tmp';
  writeFileSync(tmp,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  renameSync(tmp,output);
  return result;
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const [input,output,flag]=process.argv.slice(2);
  if (!input) throw Error('Usage: node scripts/jamle/validate-snapshot.mjs INPUT [OUTPUT] [--staging]');
  if (flag && flag!=='--staging') throw Error('Unknown flag');
  const data=JSON.parse(readFileSync(input,'utf8'));
  const result=output?publishSnapshot(data,output,{allowPartial:flag==='--staging'}):validateSnapshot(data);
  console.log(JSON.stringify(result.counts,null,2));
}
