#!/usr/bin/env node
/* Egyszeri átalakítás: az index.html-be ágyazott beépített térképet (DEFAULT_MAP)
 * kiírja a tiles/miskolc/ mappába (core.json + 1x1 km-es épületcsempék), és kiveszi a HTML-ből.
 * Használat: node tools/split-map.js [--hkey <szám>]
 *   --hkey: a küldetésmentések kulcsában eddig használt (szűrt) épületszám, hogy a mentések megmaradjanak. */
const fs=require('fs'),path=require('path');
const {splitMap}=require('../map-tiles.js');
const ROOT=path.join(__dirname,'..'),HTML=path.join(ROOT,'index.html'),OUT=path.join(ROOT,'tiles','miskolc');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:undefined;};

const lines=fs.readFileSync(HTML,'utf8').split('\n');
const mapLine=lines.findIndex(l=>l.startsWith('const DEFAULT_MAP='));
if(mapLine<0){console.error('Az index.html-ben nincs beágyazott DEFAULT_MAP (már szét lett bontva?).');process.exit(1);}
const map=JSON.parse(lines[mapLine].slice('const DEFAULT_MAP='.length).replace(/;\s*$/,''));

// a hídszakaszok javítása eddig betöltéskor futott, most belesütjük a core-ba
let end=mapLine+1;
const bStart=lines.findIndex((l,i)=>i>mapLine&&l.startsWith('const bundledBridges='));
if(bStart>0){
  let src='',j=bStart;for(;j<lines.length;j++){src+=lines[j]+'\n';if(/;\s*$/.test(lines[j]))break;}
  const bridges=Function('return '+src.slice('const bundledBridges='.length).trim().replace(/;$/,''))();
  for(const [i,span] of Object.entries(bridges)) map.E[i].bridge=[span];
  end=j+1;
  if(/bundledBridges/.test(lines[end]||''))end++;
}

const {core,tiles}=splitMap(map);
if(arg('--hkey'))core.info.hKey=+arg('--hkey');
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync(path.join(OUT,'core.json'),JSON.stringify(core));
for(const [k,list] of Object.entries(tiles)) fs.writeFileSync(path.join(OUT,k+'.json'),JSON.stringify(list));

// a beágyazott térkép és a hozzá tartozó megjegyzés/hídjavítás törlése
const removed=lines.splice(mapLine,end-mapLine);
fs.writeFileSync(HTML,lines.join('\n'));
const kb=f=>(fs.statSync(f).size/1024).toFixed(0)+' KB';
console.log('core.json',kb(path.join(OUT,'core.json')),'·',Object.keys(tiles).length,'csempe:',
  Object.entries(tiles).map(([k,l])=>k+'('+l.length+')').join(' '));
console.log('index.html: '+removed.length+' sor kivéve, új méret',kb(HTML));
