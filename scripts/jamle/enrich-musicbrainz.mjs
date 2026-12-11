import fs from 'node:fs/promises';
const index=JSON.parse(await fs.readFile('data/jamle/editorial-index.json','utf8'));
const output='data/jamle/staging/musicbrainz-candidates.json';
const agent=process.env.JAMLE_MB_USER_AGENT;
if(!agent) throw Error('Set JAMLE_MB_USER_AGENT to application name/version and real contact email');
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let last=0;
async function request(path,params){
  for(let attempt=0;attempt<4;attempt++){
    await new Promise(r=>setTimeout(r,Math.max(0,1200-(Date.now()-last))));
    last=Date.now();
    const url=new URL('https://musicbrainz.org/ws/2/'+path);
    for(const [k,v] of Object.entries({...params,fmt:'json'}))url.searchParams.set(k,v);
    const res=await fetch(url,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(30000)});
    if(res.ok)return res.json();
    if(![429,500,502,503,504].includes(res.status))throw Error('HTTP '+res.status);
    await new Promise(r=>setTimeout(r,Math.max(3000*2**attempt,Number(res.headers.get('retry-after')||0)*1000)));
  }
  throw Error('Retry limit');
}
let records={};
try{records=JSON.parse(await fs.readFile(output,'utf8')).records;}catch(e){if(e.code!=='ENOENT')throw e;}
const limit=Number(process.env.JAMLE_LIMIT||index.artists.length);
let processed=0;
for(const artist of index.artists){
 if(records[artist.id]||processed>=limit)continue;
 try{
 const query='artist:"'+artist.name.replace(/[\\"]/g,'\\$&')+'"';
 const search=await request('artist',{query,limit:10});
 const exact=(search.artists||[]).filter(a=>normalize(a.name)===normalize(artist.name));
 const choices=exact.map(a=>({mbid:a.id,name:a.name,score:a.score,disambiguation:a.disambiguation||null,country:a.country||null,type:a.type||null}));
 if(exact.length!==1){records[artist.id]={status:'identity-review',choices};}
 else{
 const a=exact[0], detail=await request('artist/'+a.id,{inc:'aliases+genres'});
 let groups=[],offset=0,total;
 do{
 const page=await request('release-group',{artist:a.id,type:'album',limit:100,offset});
 total=page['release-group-count'];const items=page['release-groups']||[];
 if(!items.length&&offset<total)throw Error('Incomplete pagination');
 groups.push(...items);offset+=items.length;
 }while(offset<total);
 const albums=[...new Map(groups.filter(g=>g['primary-type']==='Album'&&!(g['secondary-types']||[]).length).map(g=>[g.id,g])).values()].map(g=>({mbid:g.id,title:g.title,date:g['first-release-date']||null}));
 const years=albums.map(a=>Number(a.date?.slice(0,4))).filter(y=>y>=1900&&y<=new Date().getUTCFullYear());
 records[artist.id]={status:'discography-review',mbid:a.id,aliases:(detail.aliases||[]).map(x=>x.name),countryCode:detail.country||null,originArea:detail['begin-area']?.name||null,genreCandidates:(detail.genres||[]).map(x=>x.name),albums,studioAlbumCountCandidate:albums.length,debutYearCandidate:years.length?Math.min(...years):null,latestYearCandidate:years.length?Math.max(...years):null,monthlyListeners:null,sources:['https://musicbrainz.org/artist/'+a.id],retrievedAt:new Date().toISOString()};
 }
 }catch(e){console.error(artist.name,e.message);continue;}
 processed++;
 await fs.writeFile(output+'.tmp',JSON.stringify({schemaVersion:1,records},null,2)+'\n');
 await fs.rename(output+'.tmp',output);
}
console.log('Saved',processed,'new candidate records; total',Object.keys(records).length);
