/* Térkép csempékre bontása (böngészőben és Node-ban is).
 * A core minden, ami az induláshoz kell (utak, parkok, POI-k...), az épületek alaprajzai
 * 1x1 km-es csempékbe kerülnek, amiket a játék csak a közelükbe érve tölt be.
 * HB: minden épület befoglaló téglalapja [x0,x1,z0,z1] – ebből tudja a játék a még be nem
 * töltött csempéken is, hova nem tehet fát, autót, küldetéscélt. */
(function(root){
  const TILE_SIZE=1000, TILE_ORIGIN=-500; // a térkép közepe (0,0) egy csempe közepére esik
  const tileOf=(x,z,size=TILE_SIZE,ox=TILE_ORIGIN,oz=TILE_ORIGIN)=>Math.floor((x-ox)/size)+'_'+Math.floor((z-oz)/size);
  const bboxOf=p=>{let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const q of p){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1];}
    return [x0,x1,z0,z1];};
  function splitMap(map,size=TILE_SIZE,ox=TILE_ORIGIN,oz=TILE_ORIGIN){
    const tiles={},HB=[];
    (map.H||[]).forEach((b,i)=>{
      const bb=bboxOf(b.p),k=tileOf((bb[0]+bb[1])/2,(bb[2]+bb[3])/2,size,ox,oz);
      HB.push([Math.floor(bb[0]),Math.ceil(bb[1]),Math.floor(bb[2]),Math.ceil(bb[3])]);
      (tiles[k]||(tiles[k]=[])).push(Object.assign({i},b));
    });
    const core=Object.assign({},map);delete core.H;
    core.HB=HB;
    core.info=Object.assign({},map.info,{tiles:{size,ox,oz,keys:Object.keys(tiles).sort()}});
    return {core,tiles};
  }
  const api={TILE_SIZE,TILE_ORIGIN,tileOf,bboxOf,splitMap};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GtabbMapTiles=api;
})(typeof window!=='undefined'?window:globalThis);
