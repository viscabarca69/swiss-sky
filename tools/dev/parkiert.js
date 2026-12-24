const T=A.THREE,L=A.PK.PARKED,W=A.world,out={},v=new T.Vector3();let n=0,bad=0;const list=[];
const LEN={foehn:28,titlis:14.4,alpina:8.3,saentis:7.9,porter:11,ju52:19,feuer:19.8,fl18:17,segler:7};
for(const p of L){const S=A.PLANES[p.id],l=(A.AIRLINER[p.id]?A.AIRLINER[p.id].L:LEN[p.id]||12),w=(S.span||S.wingTip*2||l)/2;p.m.updateMatrixWorld(true);let h=0,t=0;const g=A.S.heightAt(p.m.position.x,p.m.position.z);
 for(let i=-10;i<=10;i++){v.set(0,0,i/10*l/2).applyMatrix4(p.m.matrixWorld);t++;if(W.hitBuilding(v.x,v.z,g+3,0.2))h++;}
 for(const s of [-1,-0.6,-0.3,0.3,0.6,1]){v.set(s*w*0.95,0,l*0.06).applyMatrix4(p.m.matrixWorld);t++;if(W.hitBuilding(v.x,v.z,g+3,0.2))h++;}
 n++;const k=p.A.icao;out[k]=out[k]||[0,0];out[k][0]++;if(h>0){bad++;out[k][1]++;list.push([k,p.id,Math.round(p.m.position.x),Math.round(p.m.position.z),h+'/'+t,p.m.visible]);}}
return [n,bad,out,window.__lateDone,...list.map(x=>x.join(' '))];
