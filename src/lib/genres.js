// Jam Lab controlled genre taxonomy. Add new labels here deliberately, not in individual reviews.
// Store independent canonical tags in review.genres; parent genres are inferred from subgenres.
// Legacy review.genre remains readable by the newsletter and older publishing workflows.
const tax = {
  "Rock": [
    "Classic Rock",
    "Hard Rock",
    "Alternative Rock",
    "Progressive Rock",
    "Psychedelic Rock",
    "Grunge",
    "Southern Rock",
    "Post-Grunge",
    "Acoustic Rock",
    "Roots Rock",
    "Art Rock",
    "Space Rock",
    "Indie Rock",
    "Math Rock",
    "Country Rock",
    "Blues Rock",
    "Jam Rock",
    "Pop Rock",
    "Garage Rock",
    "Stoner Rock",
    "Post-Rock"
  ],
  "Metal": [
    "Progressive Metal",
    "Glam Metal",
    "Heavy Metal",
    "Thrash Metal",
    "Death Metal",
    "Melodic Death Metal",
    "Black Metal",
    "Doom Metal",
    "Alternative Metal",
    "Nu Metal",
    "Metalcore",
    "Djent",
    "Extreme Metal",
    "Sludge Metal",
    "Stoner Metal",
    "Post-Metal",
    "Mathcore",
    "Blackened Death Metal",
    "Technical Death Metal",
    "Folk Metal",
    "Symphonic Metal",
    "Brutal Death Metal"
  ],
  "Punk & Hardcore": [
    "Punk Rock",
    "Hardcore",
    "Post-Hardcore",
    "Pop Punk",
    "Emo",
    "Midwest Emo",
    "Post-Punk"
  ],
  "Indie": [
    "Indie Rock",
    "Indie Pop",
    "Midwest Emo",
    "Shoegaze",
    "Dream Pop",
    "Math Rock"
  ],
  "Country": [
    "Traditional Country",
    "Alternative Country",
    "Outlaw Country",
    "Country Rock",
    "Americana",
    "Country Pop"
  ],
  "Folk": [
    "Americana",
    "Contemporary Folk",
    "Indie Folk",
    "Bluegrass",
    "Irish Folk",
    "Appalachian Folk",
    "Folk Pop"
  ],
  "Pop": [
    "Pop Rock",
    "Progressive Pop",
    "Synthpop",
    "New Wave",
    "Power Pop",
    "Folk Pop",
    "Indie Pop",
    "Country Pop"
  ],
  "Jazz": [
    "Fusion",
    "Contemporary Jazz",
    "Traditional Jazz",
    "Swing",
    "Bebop"
  ],
  "Blues": [
    "Blues Rock",
    "Traditional Blues"
  ],
  "Hip-Hop": [
    "Alternative Hip-Hop",
    "Rap"
  ],
  "Electronic": [
    "Ambient",
    "House",
    "Experimental Electronic"
  ],
  "R&B & Soul": [
    "Soul",
    "Funk",
    "Contemporary R&B",
    "Southern Soul"
  ],
  "Gospel": [],
  "Jam": [
    "Jam Rock",
    "Jamgrass"
  ]
};
const aliases = {
  "hardcore punk": [
    "Hardcore"
  ],
  "metallic hardcore": [
    "Hardcore",
    "Metal"
  ],
  "boston hardcore": [
    "Hardcore"
  ],
  "beatdown hardcore": [
    "Hardcore"
  ],
  "melodic metalcore": [
    "Metalcore"
  ],
  "jazz rock": [
    "Fusion"
  ],
  "jazz fusion": [
    "Fusion"
  ],
  "arena rock": [
    "Classic Rock",
    "Hard Rock"
  ],
  "western space grunge": [
    "Grunge"
  ],
  "viking metal": [
    "Metal"
  ],
  "gothenburg metal": [
    "Melodic Death Metal"
  ],
  "red dirt": [
    "Alternative Country"
  ],
  "progressive": [
    "Progressive Metal"
  ],
  "pop-punk": [
    "Pop Punk"
  ]
};
const canonical = Object.fromEntries([...new Set([...Object.keys(tax), ...Object.values(tax).flat()])].map(t => [t.toLowerCase(),t]));
export const genreTaxonomy = tax;
export function normalizeGenres(values){return [...new Set(values.flatMap(value=>{const key=value.trim().toLowerCase();return aliases[key] || (canonical[key]?[canonical[key]]:[])}))];}
export function reviewGenres(review){const explicit=Array.isArray(review.genres)?review.genres:(review.genre||"").split("/");const tags=normalizeGenres(explicit);const subgenres=tags.filter(tag=>!Object.hasOwn(tax,tag));const primary=Object.keys(tax).filter(parent=>tags.includes(parent)||tax[parent].some(tag=>subgenres.includes(tag)));return {primary,subgenres};}
