import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function extract(raw, maxYear=new Date().getUTCFullYear()){
 const clean=raw.replace(/<ref\b[^>]*\/>/gi,'').replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
 const body=clean.split(/\n={2,}[^=\n]+={2,}\s*(?:\n|$)/).filter(x=>x.trim());
 if(body.length!==1)return null;
 const s=body[0], albums=[];
 if(s.includes('{|')){
  if((s.match(/\{\|/g)||[]).length!==1)return null;
  for(const row of s.split(/^\|-/m)){
   const title=row.match(/^(?:!|\|)[^\n]*?''([^'\n]+(?:'[^'\n]+)*)''/m);
   const dates=[...row.matchAll(/^\*\s*Released:\s*[^\n]*?\b((?:19|20)\d{2})\b/gmi)];
   if(!title&&!dates.length){if(/^\|\s*(?:19|20)\d{2}\s*$/m.test(row))return null;continue}
   if(!title||dates.length!==1)return null;
   albums.push({title:title[1].replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g,'$1'),year:Number(dates[0][1])});
  }
 }else{
  for(const line of s.split('\n').filter(x=>/^\s*\*/.test(x))){
   const m=line.match(/^\s*\*\s*(?:''(.+?)''|(.+?))\s*\(((?:19|20)\d{2})\)\s*$/);
   if(!m)return null;
   albums.push({title:(m[1]||m[2]).replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g,'$1'),year:Number(m[3])});
  }
 }
 if(!albums.length||albums.some(a=>a.year>maxYear||/deluxe|remaster|reissue|unreleased/i.test(a.title))||new Set(albums.map(a=>a.title.toLowerCase())).size!==albums.length)return null;
 return {albums,studioAlbumCount:albums.length,debutYear:Math.min(...albums.map(a=>a.year)),latestYear:Math.max(...albums.map(a=>a.year))};
}
async function main(){
 const dir='data/jamle/staging/';
 const index=JSON.parse(await fs.readFile('data/jamle/editorial-index.json','utf8'));
 const candidates=JSON.parse(await fs.readFile(dir+'wikipedia-candidates.json','utf8')).records;
 const records={}, missing={identity:0,origin:0,genres:0,discography:0};let complete=0;
 for(const a of index.artists){
  const c=candidates[a.id], identity=c?.status==='discography-review'&&!!c.wikipediaUrl;
  const origin=identity&&c.countryCandidates?.length===1?c.countryCandidates[0]:null;
  const genres=identity&&c.genreCandidates?.length?c.genreCandidates:null;
  const aliases=identity&&Array.isArray(c.aliases)?c.aliases:null;
  const discography=identity&&c.studioSections?.length===1?extract(c.studioSections[0].wikitext):null;
  const fields={identity:identity?a.name:null,origin,genres,aliases,discography};
  for(const k of Object.keys(missing))if(fields[k]===null)missing[k]++;
  const all=Object.keys(missing).every(k=>fields[k]!==null);if(all)complete++;
  records[a.id]={...fields,status:all?'structured-candidate':'needs-review',sources:c?{artist:c.wikipediaUrl??null,artistRevision:c.wikipediaRevision??null,discography:c.discographyUrl??null,discographyRevision:c.studioSections?.[0]?.revision??null,wikidataId:c.wikidataId??null}:null};
 }
 const report={scope:index.artists.length,completeStructuredCandidates:complete,missing,records};
 await fs.writeFile(dir+'wikipedia-structured.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({scope:report.scope,complete,missing}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
