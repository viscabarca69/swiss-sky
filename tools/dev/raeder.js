// 28x: Radunterkante gegen Boden bei Start und Landung, je Flugzeug. args: {planes:[…]}
async (cfg)=>{const A=window.__af,T=A.THREE,out=[];
  for(const id of cfg.planes){A.startFlight({plane:id,ap:cfg.ap||'ZRH16',rev:false,air:false,hour:13,weather:'clear',wind:'calm'});A.sim(0.1,[]);const G=A.G,F=G.F,S=A.S,P=G.P,p=G.model.userData.parts,bx=new T.Box3();
    const meas=()=>{const m=G.model;m.position.copy(F.pos);m.quaternion.copy(F.q);const st={onGround:!!F.onGround,susp:F.susp?F.susp.y:0,h:F.ct&&F.gearPos>0.98?F.pos.y-S.heightAt(F.pos.x,F.pos.z):null,q:m.quaternion,pitch:Math.asin(new T.Vector3(0,0,-1).applyQuaternion(F.q).y),gearPos:F.gearPos,flapPos:0};A.animateModel(m,st,0,0.05);m.updateMatrixWorld(true);
      const r={};for(const w of p.wheels){bx.setFromObject(w,true);const v=bx.min.y-S.heightAt(F.pos.x,F.pos.z);w.getWorldPosition(_v);const k=m.worldToLocal(_v).z<-1.2?'n':'m';r[k]=r[k]==null?v:Math.min(r[k],v);}return r;};const _v=new T.Vector3();
    const R={id,ct:(F.ct||[]).length},acc=(o,r)=>{for(const k in r){const q=o[k]||(o[k]=[9,-9]);q[0]=Math.min(q[0],r[k]);q[1]=Math.max(q[1],r[k]);}};
    F.gear=true;F.gearPos=1;F.eng=1;F.thr=1;F.brake=0;F.parkBrake=false;const fw=new T.Vector3(0,0,-1).applyQuaternion(F.q);
    F.vel.copy(fw).multiplyScalar(P.Vr*0.95);const a={},b={},c={};let t=0;for(;t<14&&F.onGround;t+=0.05){A.sim(0.05,['ArrowDown']);F.thr=1;acc(a,meas());}R.start=a;R.abheben=+(Math.asin(new T.Vector3(0,0,-1).applyQuaternion(F.q).y)*57.3).toFixed(1);let lo=9;for(let k=0;k<30;k++){A.sim(0.05,[]);F.gear=true;const r=meas();lo=Math.min(lo,...Object.values(r));}R.nachAbheben=+lo.toFixed(3);
    // Landung
    const Ap=A.AIRPORTS.find(q=>q.id===(cfg.ap||'ZRH16')),q=A.fromLocal(Ap,-Ap.len/2+500,0);F.pos.set(q.x,Ap.elev+P.gearH+3,q.z);F.q.setFromEuler(new T.Euler(0.09,Math.atan2(-Ap.sin,Ap.cos),0.03,'YXZ'));F.vel.set(Ap.sin,0,-Ap.cos).multiplyScalar(P.Vref);F.vel.y=-1.6;F.onGround=false;F.airTime=9;F.thr=0;F.eng=0.2;F.gear=true;F.gearPos=1;F.w.set(0,0,0);
    for(t=0;t<6&&!F.onGround;t+=0.02){A.sim(0.02,[]);acc(c,meas());}R.aufsetzenLuft=c.m&&+c.m[0].toFixed(3);for(t=0;t<9&&!F.crashed;t+=0.05){A.sim(0.05,['KeyB']);acc(b,meas());}R.landung=b;R.crash=F.crashed;
    for(const k of ['start','landung'])for(const z in R[k])R[k][z]=R[k][z].map(v=>+v.toFixed(3));delete R.x;out.push(R);}
  return out;}
