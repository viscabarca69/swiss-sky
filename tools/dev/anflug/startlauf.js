async (cfg)=>{// Startlauf je Flugzeug: Vollgas, bei Vr ziehen (wie ein Pilot) und Vollzug ab frühester Rotation
  const A=window.__af,out=[];for(const pid of cfg.planes)for(const mode of ['vr','frueh']){
    A.startFlight({plane:pid,ap:'ZRH16',rev:false,air:false,hour:13,weather:'clear',load:cfg.load||'n'});A.sim(0.2,[]);const G=A.G,F=G.F,P=G.P;
    const x0=F.pos.x,z0=F.pos.z;let t=0,lift=0,rot=0,d=0,fl0=F.flaps;
    F.thr=1;const keys=[];for(;t<90&&F.onGround;t+=1/15){F.thr=1;F.brake=false;const V=F.ias??F.vel.length();const pull=mode==='vr'?V>=P.Vr:V>=P.Vr*0.8;if(pull&&!rot)rot=V;A.sim(1/15,pull?[cfg.key]:[]);if(F.crashed)break;}
    lift=F.ias??F.vel.length();d=Math.hypot(F.pos.x-x0,F.pos.z-z0);out.push({pid,mode,m:Math.round(F.m),flaps:fl0+'→'+F.flaps,flapPos:+F.flapPos.toFixed(2),Vr:+P.Vr.toFixed(1),rot:+rot.toFixed(1),lift:+lift.toFixed(1),kt:Math.round(lift*1.944),t:+t.toFixed(1),d:Math.round(d),cr:!!F.crashed});}
  return out;}
