import {firstLetter} from './first-letter.mjs';
// Server/build use only. Do not serialize the full catalog into an Astro page.
import snapshot from './catalog.json' with { type: 'json' };

const byId = new Map(snapshot.artists.map(a => [a.id,a]));
const central = new Intl.DateTimeFormat('en-CA', {
  timeZone:'America/Chicago', year:'numeric', month:'2-digit', day:'2-digit'
});
const epoch = Date.UTC(2026,11,16);
const dayMs = 86400000;

export function dailyPuzzle(now = new Date()) {
  const parts = Object.fromEntries(central.formatToParts(now).map(p => [p.type,p.value]));
  const date = [parts.year,parts.month,parts.day].join('-');
  const day = (Date.parse(date+'T00:00:00Z')-epoch)/dayMs;
  const n = snapshot.rotation.length;
  const artist = byId.get(snapshot.rotation[((day%n)+n)%n]);
  const {name,primaryGenre,country,studioAlbumCount,monthlyListeners,latestYear,subgenre,debutYear} = artist;
  const clues = [country,studioAlbumCount,monthlyListeners,latestYear,subgenre,firstLetter(name)];
  const labels = ['country','studioAlbumCount','monthlyListeners','latestYear','subgenre','firstLetter'];
  return {
    date,
    reveal(misses = 0) {
      if (!Number.isInteger(misses)||misses<0||misses>7) throw new RangeError('Invalid miss count');
      return {date,debutYear,primaryGenre,
        ...Object.fromEntries(labels.slice(0,misses).map((key,i)=>[key,clues[i]])),
        ...(misses>=3?{listenersCollectedOn:snapshot.collectedOn}:{}),
        ...(misses===7?{answer:name}:{})};
    },
    accepts(guess) {
      const input = normalize(guess);
      if (!input) return false;
      const matches = a => [a.name,...a.aliases].some(s => normalize(s)===input);
      if (matches(artist)) return true;
      if (snapshot.artists.some(matches)) return false;
      return [name,...artist.aliases].some(s => oneTypo(normalize(s),input));
    },
    answer:name
  };
}
function normalize(s) {
  return typeof s==='string' ? s.normalize('NFKD').toLowerCase().replace(/^the\s+/,'').replace(/[^a-z0-9]/g,'') : '';
}
function oneTypo(a,b) {
  if (a.length<5 || Math.abs(a.length-b.length)>1) return false;
  let i=0;
  while(i<a.length && a[i]===b[i]) i++;
  if(a.length!==b.length) return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length));
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}
