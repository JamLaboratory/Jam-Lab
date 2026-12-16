// Input: permitted, normalized ranking export and editorial catalog keyed by Spotify ID.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export function buildSnapshot(feed,catalog){
 const str=v=>typeof v==='string'&&!!v.trim(), date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v, id=v=>typeof v==='string'&&/^[A-Za-z0-9]{22}$/.test(v);
 if(!feed||!date(feed.snapshotDate)||!/^https:\/\/[^/\s]+/.test(feed.sourceUrl??'')||!Array.isArray(feed.rows)||!Array.isArray(catalog))throw Error('Invalid feed or catalog');
 const metadata=new Map();
 for(const a of catalog){if(!id(a.spotifyId)||metadata.has(a.spotifyId))throw Error('Duplicate or invalid catalog ID');metadata.set(a.spotifyId,a)}
 const ids=new Set(), ranks=new Set();
 for(const r of feed.rows){
 if(!id(r.spotifyId)||!str(r.name)||!Number.isSafeInteger(r.monthlyListeners)||r.monthlyListeners<0||!Number.isSafeInteger(r.worldRank)||r.worldRank<1||ids.has(r.spotifyId)||ranks.has(r.worldRank))throw Error('Invalid or duplicate ranking row');
 if(!date(r.observedDate)||r.observedDate>feed.snapshotDate||Date.parse(feed.snapshotDate)-Date.parse(r.observedDate)>86400000)throw Error('Stale or future observation');
 ids.add(r.spotifyId);ranks.add(r.worldRank)}
 const sorted=feed.rows.slice().sort((a,b)=>a.worldRank-b.worldRank);
 const complete=feed.coverage==='complete'&&str(feed.coverageEvidence)&&str(feed.sourcePermission)&&sorted.length>=500&&sorted.every((r,i)=>r.worldRank===i+1&&(i===0||r.monthlyListeners<=sorted[i-1].monthlyListeners))&&sorted.at(-1).monthlyListeners<=1000000;
 const artists=sorted.filter(r=>r.worldRank<=500||r.monthlyListeners>1000000).map(r=>{
 const a=metadata.get(r.spotifyId);
 return {id:'spotify:'+r.spotifyId,spotifyId:r.spotifyId,name:a?.canonicalName??r.name,aliases:a?.aliases??[],primaryGenre:a?.primaryGenre??null,subgenre:a?.subgenre??null,pool:a?.pool??null,country:a?.country??null,debutYear:a?.debutYear??null,latestYear:a?.latestYear??null,studioAlbumCount:a?.studioAlbumCount??null,metadataSources:a?.metadataSources??[],monthlyListeners:r.monthlyListeners,worldRank:r.worldRank,listenerObservedDate:r.observedDate,listenerSource:feed.sourceUrl,reviewStatus:a?.reviewStatus==='reviewed'?'reviewed':'pending'};
 });
 return {schemaVersion:1,snapshotDate:feed.snapshotDate,coverage:complete?'complete':'partial',coverageEvidence:feed.coverageEvidence??null,sourcePermission:feed.sourcePermission??null,artists};
}
export function suggestStudioYears(groups,snapshotDate){
 if(!Array.isArray(groups)||typeof snapshotDate!=='string')throw Error('Invalid release groups');
 const included=[],flagged=[],ids=new Set();
 for(const g of groups){
 if(!g||typeof g.id!=='string'||ids.has(g.id))throw Error('Duplicate or missing release-group ID');ids.add(g.id);
 if(g['primary-type']!=='Album')continue;
 if(!Array.isArray(g['secondary-types'])){flagged.push(g.id);continue}
 if(g['secondary-types'].length)continue;
 const d=g['first-release-date'];
 if(typeof d!=='string'||!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(d)||Number(d.slice(0,4))<1900||Number(d.slice(0,4))>Number(snapshotDate.slice(0,4))||(d.length<10&&d.slice(0,4)===snapshotDate.slice(0,4))){flagged.push(g.id);continue}
 if(d.length===10&&d>snapshotDate)continue;
 included.push({id:g.id,title:g.title,year:Number(d.slice(0,4))});
 }
 const years=included.map(g=>g.year);
 return {studioAlbumCount:years.length,debutYear:years.length?Math.min(...years):null,latestYear:years.length?Math.max(...years):null,included,flagged,reviewStatus:'pending'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [feed,catalog,out]=process.argv.slice(2);
 if(!feed||!catalog||!out)throw Error('Usage: node scripts/jamle/import-snapshot.mjs FEED.json CATALOG.json STAGING.json');
 const result=buildSnapshot(JSON.parse(readFileSync(feed,'utf8')),JSON.parse(readFileSync(catalog,'utf8')));
 writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({coverage:result.coverage,candidates:result.artists.length,pending:result.artists.filter(a=>a.reviewStatus!=='reviewed').length},null,2));
}
