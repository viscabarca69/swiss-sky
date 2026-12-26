// 17.4: Wände lotrecht. Die vereinfachten Gebäude aus swissBUILDINGS3D haben oft verzogene Wände (unten fehlen Ecken) und Löcher – aus der Strasse gesehen standen ganze Häuser schief.
// Hier werden die Wände neu gebaut: jede Aussenkante des Dachs fällt senkrecht bis zum Boden. Kanten, an die gleich hoch das nächste Dachstück stösst, bekommen keine Wand (man sähe sie nie).
// Rückgabe: true = Dreiecke liegen in XT (Nummern ab N0 sind neue Punkte in XP), false = Haus bleibt, wie es ist
const D=[],R=[],TX=[];
export function lotrecht(pos,idx,i0,i1,y0,y1,N0,XP,XT){if(y1-y0<2)return false;D.length=R.length=TX.length=0;const E=new Map(),ID=new Map();let nid=0;
  const id=i=>{const k=(Math.round(pos[i*3]*3)+16384)*1073741824+(Math.round(pos[i*3+2]*3)+16384)*32768+Math.round(pos[i*3+1]*3)+16384;let n=ID.get(k);if(n===undefined)ID.set(k,n=nid++);return n;};
  {/* stehen die Wände schon gerade, bleibt das Haus, wie es ist */let W=0,S=0;for(let i=i0;i<i1;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],nx=uy*vz-uz*vy,ny=Math.abs(uz*vx-ux*vz),nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(ny<l*.6&&uy*uy+vy*vy>4){W+=l;if(ny>l*.035)S+=l;}}if(S<W*.02)return false;}
  for(let i=i0;i<i1;i+=3){const p=idx[i],q=idx[i+1],r=idx[i+2],a=p*3,b=q*3,c=r*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);
    if(l<.02||Math.abs(ny)<l*.25)continue;{const u=Math.min(pos[a+1],pos[b+1],pos[c+1]),o=Math.max(pos[a+1],pos[b+1],pos[c+1]);if((pos[a+1]+pos[b+1]+pos[c+1])/3<y0+1.2||u<y0+1.5&&o-u>3&&Math.abs(ny)<l*.75||o-u>4.8&&Math.abs(ny)<l*.52)continue;}/* Bodenplatte oder schräg gezogene Wand */D.push(p,q,r);TX.push(pos[a],pos[a+1],pos[a+2],pos[b],pos[b+1],pos[b+2],pos[c],pos[c+1],pos[c+2]);
    const K=[id(p),id(q),id(r)],V=[p,q,r];for(let e=0;e<3;e++){const s=K[e],t=K[(e+1)%3];if(s===t)continue;const k=s<t?s*65536+t:t*65536+s,o=E.get(k);if(o)o.n++;else E.set(k,{n:1,a:V[e],b:V[(e+1)%3],c:V[(e+2)%3],s,t});}}
  if(!D.length)return false;
  for(const o of E.values()){if(o.n!==1)continue;const a=o.a*3,b=o.b*3,c=o.c*3,ex=pos[b]-pos[a],ez=pos[b+2]-pos[a+2],l=Math.hypot(ex,ez);if(l<.3)continue;
    // Punkt knapp ausserhalb der Kante: liegt dort schon ein Dach auf gleicher Höhe?
    let nx=-ez/l,nz=ex/l;if((pos[c]-pos[a])*nx+(pos[c+2]-pos[a+2])*nz>0){nx=-nx;nz=-nz;}const x=(pos[a]+pos[b])/2+nx*.35,z=(pos[a+2]+pos[b+2])/2+nz*.35,y=(pos[a+1]+pos[b+1])/2;let zu=false;
    for(let q=0;q<TX.length;q+=9){const ax=TX[q],az=TX[q+2],bx=TX[q+3],bz=TX[q+5],cx=TX[q+6],cz=TX[q+8],d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-4)continue;const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d;if(u<0||v<0||u+v>1)continue;if(u*TX[q+1]+v*TX[q+4]+(1-u-v)*TX[q+7]>y-.5){zu=true;break;}}
    if(!zu)R.push(o);}
  if(!R.length)return false;const F=new Map(),fuss=(i,k)=>{let n=F.get(k);if(n===undefined){n=N0+XP.length/4;XP.push(pos[i*3],y0,pos[i*3+2],i);F.set(k,n);}return n;};
  for(const i of D)XT.push(i);for(const o of R){const p=fuss(o.a,o.s),q=fuss(o.b,o.t);XT.push(o.a,o.b,p,o.b,q,p);}return true;}
