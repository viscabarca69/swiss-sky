async (cfg)=>{
  const A=window.__af,T=A.THREE,D=Math.PI/180,M=await import('/swiss-sky/js/approach.js');const out=[];
  for(const sc of cfg.sc){
    A.startFlight({plane:sc.pid,ap:sc.ap,rev:false,air:true,hour:13,weather:'clear'});A.sim(0.1,[]);
    const G=A.G,F=G.F,S=A.S,P=G.P;const opts=M.approachOptions(sc.icao),oi=opts.findIndex(q=>q.rwy===sc.rwy),Ap=opts[oi].A;
    const x=Ap.x+Math.sin(sc.b*D)*sc.dk*1000,z=Ap.z-Math.cos(sc.b*D)*sc.dk*1000;const y=sc.y;
    const hx=Ap.x-x,hz=Ap.z-z,hl=Math.hypot(hx,hz),ux=hx/hl,uz=hz/hl,V=sc.v||(P.prop?P.Vref*1.8:150);
    F.pos.set(x,y,z);F.q.setFromEuler(new T.Euler(0,Math.atan2(-ux,-uz),0,'YXZ'));F.vel.set(ux*V,0,uz*V);F.w.set(0,0,0);F.onGround=false;F.gear=false;F.gearPos=0;F.flaps=0;F.thr=0.5;
    const pl=A.apprTest(sc.icao,oi);if(!pl){out.push({sc,L:0,orbits:0,vex:0,t:0,ph:'abgelehnt',maxDy:0,replans:0,crashed:[...document.querySelectorAll('.toast,#toast')].map(e=>e.innerText).join(' / ').slice(-200),log:[]});continue;}if(!G.ap)A.apEngage(false);
    const log=[];let maxDy=0,t=0,ph='',crashed=false,replans=0,lastMade=pl.made;
    const dbg=[];for(;t<cfg.sec;t+=5){{const ag=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(ag<70&&!F.onGround||dbg.length&&dbg.length<60){for(let k=0;k<20;k++){A.sim(0.25,[]);const a2=F.pos.y-S.groundAt(F.pos.x,F.pos.z);dbg.push([+a2.toFixed(1),+F.vel.y.toFixed(2),+(F.gammaT/D).toFixed(2),+(Math.asin(F.vel.y/F.vel.length())/D).toFixed(2),+F.thr.toFixed(2),G.ap?G.ap.mode:'-',G.ap&&G.ap.al&&G.ap.al.fl?1:0,F.onGround?1:0,+F.vel.length().toFixed(1)]);}}else A.sim(5,[]);}if(F.crashed){crashed=((F.events.find(e=>e.type==="crash")||{}).reason||"main")+" "+(window.__af.G.oops||"")+" agl"+Math.round(F.pos.y-window.__af.S.groundAt(F.pos.x,F.pos.z));await new Promise(r=>setTimeout(r,3200));crashed+=" | "+(document.getElementById("result")||{}).innerText?.slice(0,160);break;}const g=G.apprG;if(!G.appr)break;if(G.appr.made!==lastMade){replans++;lastMade=G.appr.made;}
      if(g){ph=g.phase;if(g.phase!=='final'||g.toGo>1500)maxDy=Math.max(maxDy,Math.abs(g.dy));
        if(t%30===0)log.push([t,Math.round(F.pos.y),Math.round(g.p.y),g.phase,Math.round(g.toGo/100)/10,Math.round(Math.hypot(F.vel.x,F.vel.z)),F.spoiler?1:0]);
        if(g.phase==='final'&&g.toGo<900)break;}}
    out.push({sc,L:Math.round(pl.L),orbits:pl.orbits||0,vex:Math.round(pl.vex),gE:+(pl.gE||0).toFixed(3),cdef:Math.round(pl.cdef||0),unsafe:pl.unsafe,t,ph,maxDy:Math.round(maxDy),replans,crashed,dbg,lt:G.lastTouch?JSON.stringify({t:G.lastTouch.tot,l:G.lastTouch.letter,p:G.lastTouch.parts}).slice(0,400):null,ap:G.ap?G.ap.mode:'off',v:+F.vel.length().toFixed(1),log});}
  return out;}
