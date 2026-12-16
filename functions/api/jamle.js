import {dailyPuzzle} from '../../data/jamle/game/daily.mjs';

export async function onRequest({request}) {
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
  const p=dailyPuzzle();
  let guesses=[];
  if(request.method==='POST'){
    if(!request.headers.get('content-type')?.startsWith('application/json')) return reply({},415);
    const body=await request.json().catch(()=>null);
    if(!Array.isArray(body?.guesses)||body.guesses.length>7||
      body.guesses.some(g=>typeof g!=='string'||!g.trim()||g.length>100)) return reply({},400);
    if(body.date===p.date) guesses=body.guesses;
  } else if(request.method!=='GET') return reply({},405);
  const win=guesses.findIndex(g=>p.accepts(g));
  const used=win<0?guesses.length:win+1;
  const result=win>=0?'won':used===7?'lost':'playing';
  return reply({...p.reveal(win<0?used:win),result,used,...(win>=0?{answer:p.answer}:{})});
}
