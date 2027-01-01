const PID='@P',AB='@A',o=[];document.getElementById('desk').style.display='none';
A.startFlight({rev:false,weather:'fair',wind:'light',hour:13,plane:PID,ap:AB,air:false,gate:false,season:'winter'});for(let i=0;i<400&&A.state!=='fly';i++)await new Promise(r=>setTimeout(r,250));
const G=A.G,F=G.F,P=G.P,S=A.S,M=await import('/js/approach.js');F.pos.y+=+(window.__PH||60);F.onGround=false;F.vel.set(0,0,-P.Vref*1.4).applyQuaternion(F.q);o.push([0,1000,2000,3000,4000].map(h=>M.climbGrad(F,P,h).toFixed(3)).join(' '));
for(const q of M.approachOptions('@I')){const t=performance.now(),n=M.planApproach(F,P,q,S);o.push(`${q.rwy} ok ${n.ok} ref ${n.refused||0} L ${Math.round(n.L/1000)} km pre ${Math.round(n.pre)} clear ${Math.round(n.clear)} vex ${Math.round(n.vex)} cdef ${Math.round(n.cdef)} cr ${Math.round(n.cr)} orb ${n.orbits||0} steep ${(n.steep||0).toFixed(3)} W ${n.c&&n.c.W.length} ${Math.round(performance.now()-t)} ms`);}
return o.join('\n');
