async (cfg)=>{// Abstand der geplanten Bahn zum Gelände, Kreise, Umweg – auch aus tiefen Talpositionen (alts 'tal')
  const M=await import('/swiss-sky/js/approach.js'+(cfg.q||''));const A=window.__af,S=A.S,T=A.THREE,D=Math.PI/180;
  const icaos=cfg.icaos||[...new Set(A.AIRPORTS.map(a=>a.icao))];const out=[],t0=performance.now();
  for(const icao of icaos){const opts=M.approachOptions(icao);
    for(const [oi,o] of opts.entries()){if(cfg.onlySafe&&!o.safe)continue;const Ap=o.A;
      for(const pid of cfg.planes){const P=A.PLANES[pid],jet=!P.prop;
        for(const b of cfg.brg)for(const dk of cfg.dist)for(const alt of cfg.alts){
          let x=Ap.x+Math.sin(b*D)*dk*1000,z=Ap.z-Math.cos(b*D)*dk*1000;
          if(alt==='tal'){let bg=1e9,bx=x,bz=z;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const g=S.groundAt(x+i*700,z+j*700);if(g<bg){bg=g;bx=x+i*700;bz=z+j*700;}}x=bx;z=bz;}
          const g=S.groundAt(x,z),y=alt==='tal'?g+500:alt==='mid'?Math.max(g+700,jet?3500:2500):Math.max(g+900,jet?7000:4000),V=jet?(alt==='tal'?P.Vref*1.5:140):P.Vref*1.7;
          let hx=Ap.x-x,hz=Ap.z-z;const hl=Math.hypot(hx,hz)||1;const F={pos:new T.Vector3(x,y,z),vel:new T.Vector3(hx/hl*V,0,hz/hl*V)};
          const t1=performance.now();let pl=null;try{pl=M.planApproach(F,P,o,S);}catch(e){out.push({icao,rwy:o.rwy,err:String(e.stack||e).slice(0,300)});continue;}
          const ms=Math.round(performance.now()-t1),R={icao,rwy:o.rwy,pid,b,dk,alt,ms,y:Math.round(y)};out.push(R);if(!pl){R.none=1;continue;}
          let c=1e9,ci=0,mD=0;pl.pts.forEach((p,i)=>{if(p.s<800||pl.L-p.s<900)return;const h=p.y-S.groundAt(p.x,p.z);if(h<c){c=h;ci=i;}});
          let orbs=0;for(let i=1;i<pl.pts.length;i++)if(pl.pts[i].orb)orbs+=pl.pts[i].s-pl.pts[i-1].s;
          Object.assign(R,{L:Math.round(pl.L),dir:Math.round(hl),c:Math.round(c),cs:Math.round(pl.pts[ci].s),sIF:Math.round(pl.sIF),sF:Math.round(pl.sFAF),vex:Math.round(pl.vex),cdef:Math.round(pl.cdef),orb:pl.orbits||0,ol:Math.round(orbs),un:!!pl.unsafe,refused:!!pl.refused,kind:pl.kind||''});}}
    }if(performance.now()-t0>cfg.maxMs)break;}
  return out;}
