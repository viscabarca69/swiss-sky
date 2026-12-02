async (cfg)=>{
  const A=window.__af,T=A.THREE,D=Math.PI/180,M=await import('/swiss-sky/js/approach.js');const out=[];
  for(const sc of cfg.sc){
    A.startFlight({plane:sc.pid,ap:sc.ap,rev:false,air:true,hour:13,weather:'clear'});A.sim(0.1,[]);
    const G=A.G,F=G.F,S=A.S,P=G.P;const opts=M.approachOptions(sc.icao),oi=opts.findIndex(q=>q.rwy===sc.rwy),Ap=opts[oi].A;
    const x=Ap.x+Math.sin(sc.b*D)*sc.dk*1000,z=Ap.z-Math.cos(sc.b*D)*sc.dk*1000;const y=sc.y;
    const hx=Ap.x-x,hz=Ap.z-z,hl=Math.hypot(hx,hz),ux=hx/hl,uz=hz/hl,V=sc.v||(P.prop?P.Vref*1.8:150);
    F.pos.set(x,y,z);F.q.setFromEuler(new T.Euler(0,Math.atan2(-ux,-uz),0,'YXZ'));F.vel.set(ux*V,0,uz*V);F.w.set(0,0,0);F.onGround=false;F.gear=false;F.gearPos=0;F.flaps=0;F.thr=0.5;
    const pl=A.apprTest(sc.icao,oi);if(!G.ap)A.apEngage(false);
    const log=[];let maxDy=0,t=0,ph='',crashed=false,replans=0,lastMade=pl.made;
    for(;t<cfg.sec;t+=5){A.sim(5,[]);if(F.crashed){crashed=true;break;}const g=G.apprG;if(!G.appr)break;if(G.appr.made!==lastMade){replans++;lastMade=G.appr.made;}
      if(g){ph=g.phase;if(g.phase!=='final'||g.toGo>1500)maxDy=Math.max(maxDy,Math.abs(g.dy));
        if(t%30===0)log.push([t,Math.round(F.pos.y),Math.round(g.p.y),g.phase,Math.round(g.toGo/100)/10,Math.round(Math.hypot(F.vel.x,F.vel.z)),F.spoiler?1:0]);
        if(g.phase==='final'&&g.toGo<900)break;}}
    out.push({sc,L:Math.round(pl.L),orbits:pl.orbits||0,vex:Math.round(pl.vex),gE:+(pl.gE||0).toFixed(3),cdef:Math.round(pl.cdef||0),unsafe:pl.unsafe,t,ph,maxDy:Math.round(maxDy),replans,crashed,log});}
  return out;}
