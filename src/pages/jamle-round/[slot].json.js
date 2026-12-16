import catalog from '../../../data/jamle/game/catalog.json';
export function getStaticPaths(){
  const lookup=new Map(catalog.artists.map(a=>[a.id,a]));
  return catalog.rotation.map((id,i)=>({params:{slot:String(i)},props:{artist:lookup.get(id)}}));
}
export function GET({props}){
  const {name,aliases,country,debutYear,primaryGenre,studioAlbumCount,monthlyListeners,latestYear,subgenre}=props.artist;
  return Response.json({name,aliases,country,debutYear,primaryGenre,studioAlbumCount,monthlyListeners,latestYear,subgenre,firstLetter:Array.from(name)[0],listenersCollectedOn:catalog.collectedOn});
}