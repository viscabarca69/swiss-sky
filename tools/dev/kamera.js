// 28af: Ruhe der Verfolgerkamera bei unregelmässigen Bildzeiten. args: {"L":[{"plane":"fl18","air":true,"v":280,"agl":350}]}
async (cfg)=>{const A=window.__af,T=A.THREE,out={};
 for(const c of cfg.L){A.startFlight({plane:c.plane,ap:c.ap||'PAY',rev:false,air:!!c.air,hour:13,weather:'clear',wind:'calm'});A.sim(0.1,[]);const G=A.G,F=G.F;G.cam=0;G.camSnap=true;
  let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};const D=[],Y=[];let t=0;const h=1.05;const p=A.toXZ(47.05,7.1);let ys=null;
  for(let i=0;i<900;i++){const dt=rnd()<0.15?0.034+rnd()*0.012:0.0167;t+=dt;
   if(c.air){if(i===0)F.pos.set(p.x,1000,p.z);F.vel.set(Math.sin(h)*c.v,0,-Math.cos(h)*c.v);F.pos.addScaledVector(F.vel,dt);const g=A.S.groundAt(F.pos.x,F.pos.z)+c.agl;ys=ys==null?g:ys+(g-ys)*Math.min(1,dt*0.8);F.pos.y=Math.max(ys,g-c.agl*0.6);F.q.setFromEuler(new T.Euler(0,-h,0,'YXZ'));F.onGround=false;}
   A.updateCam(dt);A.cam.updateMatrixWorld();if(i<120)continue;D.push(A.cam.position.distanceTo(F.pos));Y.push(A.cam.rotation.x*57.3);}
  const jit=a=>{let s=0,m=0;for(let i=2;i<a.length;i++){const d=Math.abs(a[i]-2*a[i-1]+a[i-2]);s+=d;m=Math.max(m,d);}return[+(s/a.length).toFixed(3),+m.toFixed(2)];};
  out[c.plane+(c.air?' '+c.v+' m/s '+c.agl+' m':'')]={abstand:[Math.min(...D),Math.max(...D)].map(v=>+v.toFixed(1)),ruckDist:jit(D),ruckNick:jit(Y),reihe:c.reihe?D.slice(0,200).map(v=>+v.toFixed(2)):undefined};}
 return out;}
