// Staging only. Wikidata links resolve Wikipedia identities; album candidates require explicit studio headings.
import fs from 'node:fs/promises';
const dir='data/jamle/staging/', output=dir+'wikipedia-candidates.json';
const index=JSON.parse(await fs.readFile('data/jamle/editorial-index.json','utf8'));
const mb=JSON.parse(await fs.readFile(dir+'musicbrainz-candidates.json','utf8')).records;
const ledger=JSON.parse(await fs.readFile(dir+'verification-ledger.json','utf8')).records;
let records={};try{records=JSON.parse(await fs.readFile(output,'utf8')).records}catch(e){if(e.code!=='ENOENT')throw e}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const agent='JamleMetadata/1.0 (https://jamlaboratory.com)';
let last=0;
async function api(host,p){
 for(let i=0;i<5;i++){
  await sleep(Math.max(0,1100-(Date.now()-last)));last=Date.now();
  const u=new URL('https://'+host+'/w/api.php');for(const [k,v] of Object.entries({...p,format:'json',formatversion:2,maxlag:5}))u.searchParams.set(k,v);
  try{const r=await fetch(u,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(30000)});
   if(!r.ok){if(![429,500,502,503,504].includes(r.status))throw new Error('Permanent HTTP '+r.status);await sleep(Math.max(3000*2**i,Number(r.headers.get('retry-after')||0)*1000));continue}
   const j=await r.json();if(j.error){if(j.error.code==='maxlag'){await sleep(5000*2**i);continue}throw Error(j.error.code)}return j;
  }catch(e){if(e.message.startsWith('Permanent')||i===4)throw e;await sleep(3000*2**i)}
 }throw Error('Retry exhausted');
}
const wiki=p=>api('en.wikipedia.org',p), wd=p=>api('www.wikidata.org',p);
const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const label=e=>e?.labels?.en?.value;
const claims=(e,p)=>[...new Set((e.claims?.[p]||[]).map(c=>c.mainsnak?.datavalue?.value?.id).filter(Boolean))];
async function entity(id){return (await wd({action:'wbgetentities',ids:id,props:'labels|descriptions|aliases|claims|sitelinks',languages:'en',sitefilter:'enwiki'})).entities[id]}
async function labels(ids){if(!ids.length)return [];const j=await wd({action:'wbgetentities',ids:ids.slice(0,50).join('|'),props:'labels',languages:'en'});return ids.map(id=>label(j.entities[id])).filter(Boolean)}
async function collect(a){
 const search=await wiki({action:'query',generator:'search',gsrsearch:a.name+' musician band',gsrlimit:8,prop:'pageprops|description|info',inprop:'url'});
 const pages=(search.query?.pages||[]).filter(p=>p.pageprops?.wikibase_item&&!p.pageprops?.disambiguation&&/band|musician|singer|rapper|artist|group|duo|composer/i.test(p.description||'')&&fold(p.title.replace(/\s*\([^)]*\)$/,''))===fold(a.name));
 if(pages.length!==1)return {status:'identity-review',choices:pages.map(p=>({title:p.title,url:p.fullurl,description:p.description}))};
 const p=pages[0],e=await entity(p.pageprops.wikibase_item),m=mb[a.id];
 const linked=(e.claims?.P434||[]).map(c=>c.mainsnak?.datavalue?.value);
 if(m?.mbid&&linked.length&&!linked.includes(m.mbid))return {status:'identity-conflict',url:p.fullurl,linked};
 const genres=await labels(claims(e,'P136')); let countries=await labels(claims(e,'P495'));
 if(!countries.length){const raw=await wiki({action:'parse',pageid:p.pageid,section:0,prop:'wikitext'}); const lead=raw.parse?.wikitext||''; const origin=lead.match(/^\s*\|\s*origin\s*=\s*(.+)$/mi); if(origin){const links=[...origin[1].matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map(x=>x[1]); const known=['United States','United Kingdom','England','Scotland','Wales','Northern Ireland','Canada','Australia','Germany','Sweden','Norway','Finland','France','Ireland','Japan','Brazil','Mexico','Italy','Spain','Netherlands','Denmark','Poland','New Zealand','South Korea','India','Argentina','Belgium','Switzerland','Austria','Portugal','Iceland','Greece']; const found=known.filter(k=>links.includes(k)||new RegExp('(?:^|,\\s*)'+k+'(?:\\s*$|\\s*[,<])','i').test(origin[1])); if(found.length===1)countries=found; }}
 const aliases=(e.aliases?.en||[]).map(x=>x.value);
 const titles=[p.title+' discography',p.title.replace(/\s*\([^)]*\)$/,'')+' discography',p.title];
 let sections=[],source=null;
 for(const title of [...new Set(titles)]){
  const q=await wiki({action:'query',titles:title,redirects:1,prop:'info',inprop:'url'});const page=q.query?.pages?.[0];if(!page||page.missing)continue;
  const parsed=await wiki({action:'parse',pageid:page.pageid,prop:'sections|revid'});
  const matches=(parsed.parse?.sections||[]).filter(s=>/^studio albums?$/i.test(s.line.trim()));
  if(matches.length!==1)continue;
  const raw=await wiki({action:'parse',pageid:page.pageid,section:matches[0].index,prop:'wikitext|revid'});
  sections=[{heading:matches[0].line,wikitext:raw.parse.wikitext,revision:raw.parse.revid}];source=page.fullurl;break;
 }
 // Raw section retained as evidence, not treated as a verified count: table formats and nested sections vary.
 return {status:'discography-review',name:a.name,pool:a.pool,wikipediaUrl:p.fullurl,wikipediaRevision:p.lastrevid,wikidataId:e.id,wikidataRevision:e.lastrevid,identityCorroborated:!!m?.mbid&&linked.includes(m.mbid),aliases,genreCandidates:genres,countryCandidates:countries,discographyUrl:source,studioSections:sections,existingEvidence:!!ledger[a.id],monthlyListeners:null,observedAt:new Date().toISOString(),attribution:'Wikipedia contributors (CC BY-SA); Wikidata (CC0)'};
}
let n=0;for(const a of index.artists){if((records[a.id]&&(!process.env.JAMLE_RETRY||records[a.id].retryVersion===2||(records[a.id].status==='discography-review'&&records[a.id].countryCandidates?.length&&records[a.id].studioSections?.length)))||n>=Number(process.env.JAMLE_LIMIT||25))continue;try{const fresh=await collect(a); records[a.id]={...fresh,retryVersion:2,previousEvidence:records[a.id]??null}}catch(e){console.error(a.name,e.message);break}n++;await fs.writeFile(output+'.tmp',JSON.stringify({schemaVersion:1,records},null,2)+'\n');await fs.rename(output+'.tmp',output)}
console.log('New candidates',n,'total',Object.keys(records).length);if(!n&&Object.keys(records).length<index.artists.length)process.exitCode=1;
