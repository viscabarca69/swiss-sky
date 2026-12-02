async (cfg)=>{
  const M=await import('/swiss-sky/js/approach.js');const A=window.__af,S=A.S,T=A.THREE,D=Math.PI/180;
  const icaos=cfg.icaos||[...new Set(A.AIRPORTS.map(a=>a.icao))];const out=[];const t0=performance.now();
  for(const icao of icaos){let opts=[];try{opts=M.approachOptions(icao);}catch(e){continue;}
    opts.forEach((o,oi)=>{if(cfg.onlySafe&&!o.safe)return;const Ap=o.A;
      for(const pid of cfg.planes){const P=A.PLANES[pid],jet=!P.prop;
        for(const b of cfg.brg)for(const dk of cfg.dist)for(const alt of cfg.alts){
          const x=Ap.x+Math.sin(b*D)*dk*1000,z=Ap.z-Math.cos(b*D)*dk*1000,g=S.groundAt(x,z);
          const y=alt==='low'?g+400:alt==='mid'?Math.max(g+700,jet?3500:2500):Math.max(g+900,jet?9500:4000);
          const V=jet?150:P.Vref*2,hx=Ap.x-x,hz=Ap.z-z,hl=Math.hypot(hx,hz);
          const F={pos:new T.Vector3(x,y,z),vel:new T.Vector3(hx/hl*V,0,hz/hl*V)};
          let pl=null;const t1=performance.now();try{pl=M.planApproach(F,P,o,S);}catch(e){out.push({icao,oi,pid,b,dk,alt,err:String(e).slice(0,100)});continue;}
          if(!pl){out.push({icao,oi,pid,b,dk,alt,none:1});continue;}
          const pts=pl.pts,n=Math.min(pl.iFAF,pts.length-1);let maxC=0,maxD=0,iC=-1,iD=-1,ups=0,dir=0;
          for(let i=0;i+1<=n;i++){let j=i+1;while(j<n&&pts[j].s-pts[i].s<400)j++;const ds=pts[j].s-pts[i].s;if(ds<100)break;const gr=(pts[j].y-pts[i].y)/ds;
            if(gr>maxC){maxC=gr;iC=i;}if(-gr>maxD){maxD=-gr;iD=i;}
            const d=gr>0.004?1:gr<-0.004?-1:0;if(d&&d!==dir){if(dir===-1&&d===1)ups++;dir=d;}}
          const gc=jet?0.065:P.mass>8000?0.055:0.05;
          out.push({icao,rwy:o.rwy,oi,pid,b,dk,alt,y0:Math.round(y),jump:Math.round(pts[0].y-y),maxC:+maxC.toFixed(3),maxD:+maxD.toFixed(3),sC:iC>=0?Math.round(pts[iC].s):-1,sD:iD>=0?Math.round(pts[iD].s):-1,ups,
            L:Math.round(pl.L),vex:Math.round(pl.vex||0),orb:pl.orbits||0,sIF:Math.round(pl.sIF),yIF:Math.round(pl.yIF),cr:Math.round(pl.cr),unsafe:!!pl.unsafe,gc,ms:Math.round(performance.now()-t1)});}}});
    if(performance.now()-t0>cfg.maxMs)break;}
  return out;}
