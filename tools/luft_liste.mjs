// liste.mjs <zoom> → liste_<z>.txt: alle Web-Mercator-Kacheln, die die Schweiz berühren
import fs from 'node:fs';const {GEO,BORDER}=await import('/home/claude/dev/js/swissdata.js');const z=+process.argv[2],n=2**z;
const inCH=(x,zz)=>{let c=false;for(const r of BORDER)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const xi=r[i],zi=r[i+1],xj=r[j],zj=r[j+1];if((zi>zz)!==(zj>zz)&&x<(xj-xi)*(zz-zi)/(zj-zi)+xi)c=!c;}return c;};
const lonT=x=>x/n*360-180,latT=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI,tx=lon=>(lon+180)/360*n,ty=lat=>{const r=lat*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n;};
const X=lon=>(lon-GEO.lon0)*GEO.kx,Z=lat=>-(lat-GEO.lat0)*GEO.kz,S=new Set();
for(const r of BORDER)for(let i=0;i<r.length;i+=2){const j=(i+2)%r.length,m=Math.ceil(Math.hypot(r[j]-r[i],r[j+1]-r[i+1])/150)||1;for(let k=0;k<m;k++){const x=r[i]+(r[j]-r[i])*k/m,zz=r[i+1]+(r[j+1]-r[i+1])*k/m;S.add(Math.floor(tx(GEO.lon0+x/GEO.kx))+' '+Math.floor(ty(GEO.lat0-zz/GEO.kz)));}}
const a=Math.floor(tx(5.9)),b=Math.floor(tx(10.6)),c=Math.floor(ty(47.85)),d=Math.floor(ty(45.75));for(let x=a;x<=b;x++)for(let y=c;y<=d;y++)if(inCH(X(lonT(x+.5)),Z(latT(y+.5))))S.add(x+' '+y);
fs.writeFileSync(`liste_${z}.txt`,[...S].join('\n'));console.log(z,S.size,BORDER.length,JSON.stringify(GEO));
