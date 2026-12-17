async (cfg)=>{// Querlage halten: mit Querruder auf den Zielwert rollen, loslassen, 20 s beobachten (Querlage, Höhe, Tempo)
  const A=window.__af,out=[],D=180/Math.PI;for(const pid of cfg.planes)for(const z of cfg.ziel){A.startFlight({plane:pid,ap:'ZRH16',rev:false,air:true,hour:13,weather:'clear'});A.sim(0.1,[]);
    const F=A.G.F,P=A.G.P;F.pos.y=4500;F.vel.set(0,0,-(cfg.v||180));F.q.identity();F.w.set(0,0,0);F.gear=false;F.gearPos=0;F.flaps=0;F.flapPos=0;F.gammaT=0;F.bHold=null;F.thr=cfg.thr||0.7;F.eng=F.thr;
    const bank=()=>F.bank*D;let t=0,rel=0;const key=z>0?'ArrowRight':'ArrowLeft';let up=0;void P;
    while(t<12){A.sim(1/60,[cfg.kr||key]);t+=1/60;const b=Math.abs(bank());if(b>=Math.abs(z)-(cfg.lead||0)){up=1;break;}}
    rel=bank();const y0=F.pos.y,S=[];for(let k=0;k<20;k++){A.sim(1,[]);S.push([+bank().toFixed(1),Math.round(F.pos.y-y0),Math.round(F.vel.length())]);if(F.crashed)break;}
    out.push({pid,z,up,rel:+rel.toFixed(1),s1:S[0],s2:S[1],s5:S[4],s10:S[9],s20:S[19],cr:F.crashed||''});}
  return out;}
