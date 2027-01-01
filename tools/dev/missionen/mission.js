const ID='@M',o=[],T0=performance.now();document.getElementById('desk').style.display='none';window.__apAlle=1;A.save.settings.heliOk=1;
A.startFlight({mission:ID});for(let i=0;i<600&&A.state!=='fly';i++)await new Promise(r=>setTimeout(r,250));
const G=A.G,F=G.F,P=G.P,S=A.S,E=A.THREE.Euler;G.warp=1e-6;const N=G.obj.length,KT=k=>document.dispatchEvent(new KeyboardEvent('keydown',{code:k,bubbles:true}))||window.dispatchEvent(new KeyboardEvent('keydown',{code:k}));
o.push(`${ID} ${P.id} Ziele ${G.obj.map(q=>q.type).join(' ')}`);const yawV=()=>Math.atan2(-F.vel.x,-F.vel.z);
const zu=(x,y,z,v,yaw,vy)=>{F.pos.set(x,y,z);F.vel.set(-Math.sin(yaw)*v,vy||0,-Math.cos(yaw)*v);F.q.setFromEuler(new E(0,yaw,0,'YXZ'));F.w&&F.w.set(0,0,0);};
let t=0,tO=0,oi=-1,lt=0,hand=0,wz=0,log=[];const LIM=@L;
for(;t<LIM&&!G.done&&!F.crashed;){const q=G.obj[G.oi],dt=F.onGround?1/30:1/20;if(G.oi!==oi){oi=G.oi;log.push(`${q?q.type:'Ende'}@${Math.round(t)}`);tO=t;hand=0;}if(!q)break;
 const D=Math.hypot(q.x-F.pos.x,q.z-F.pos.z);
 const heli=P.heli,hk=heli||P.glider||G.emergOn||(ID==='m15'||ID==='n3');
 if(q.type==='taxi'){if(F.onGround){G.atGate=false;G.push=null;zu(q.x,F.pos.y,q.z,0,yawV());F.pos.y=S.groundAt(q.x,q.z)+P.gearH;}A.__simStep(1,dt);if(G.oi!==oi&&G.startAP){const Q=G.startAP,s=-1,a=G.startRev||true;const p=A.fromLocal(Q,s*(Q.len/2-60)*-1,0),y=Math.PI-Q.a;zu(p.x,S.groundAt(p.x,p.z)+P.gearH,p.z,0,y);F.onGround=true;}t+=dt;continue;}
 if(q.type==='hover'||q.type==='lvs'||q.type==='hland'&&(heli||D<2500)||(q.type==='ring'&&hk)||q.type==='land'&&hk||q.type==='spot'||q.type==='scoop'||q.type==='fire'||q.type==='wland'||q.type==='form'||q.type==='drop'){
  if(G.ap&&q.type!=='ring')A.apEngage&&0;
  const yw=Math.atan2(-(q.x-F.pos.x),-(q.z-F.pos.z));
  if(q.type==='ring'){F.onGround=false;const v=heli?55:P.Vref*1.3,k=Math.min(1,v*dt/Math.max(1,Math.hypot(D,q.y-F.pos.y)));F.pos.lerp(new A.THREE.Vector3(q.x,q.y,q.z),k);F.pos.y=Math.max(F.pos.y,S.groundAt(F.pos.x,F.pos.z)+45);F.vel.set(-Math.sin(yw)*v*.99,0,-Math.cos(yw)*v*.99);F.q.setFromEuler(new E(0,yw,0,'YXZ'));}
  else if(q.type==='hover'){F.onGround=false;zu(q.x,q.y+P.gearH+Math.min(10,(q.h||18)*.6),q.z,0,yw);}
  else if(q.type==='lvs'){F.onGround=false;zu(q.vx,q.vy+P.gearH+6,q.vz,0,yw);}
  else if(q.type==='hland'&&heli){F.thr=0;if(!hand){hand=1;F.onGround=false;zu(q.x,S.groundAt(q.x,q.z)+P.gearH+.6,q.z,0,0,-.4);}if(t-tO>6&&!F.onGround&&t-wz>6){wz=t;zu(q.x,S.groundAt(q.x,q.z)+P.gearH+.2,q.z,0,0,-.3);}}
  else if(q.type==='hland'){if(!hand){hand=1;if(G.ap)KT('KeyU');const a=q.dir||yw;F.gear=true;F.gearPos=1;const b=q.r*.55;zu(q.x+Math.sin(a)*b,S.groundAt(q.x+Math.sin(a)*b,q.z+Math.cos(a)*b)+P.gearH+.4,q.z+Math.cos(a)*b,9,a,-.3);}F.thr=0;F.brake=true;if(!F.onGround&&t-tO>8&&t-wz>8){wz=t;hand=0;}}
  else if(q.type==='land'){if(!hand){hand=1;const Q=q.ap,p=A.fromLocal(Q,-Q.len/2+120,0);F.gear=true;F.gearPos=1;F.onGround=false;zu(p.x,S.groundAt(p.x,p.z)+P.gearH+(heli?.8:1.0),p.z,heli?0:P.Vref*(P.glider?.9:1),-Q.a,-.6);F.q.setFromEuler(new E(heli?0:.07,-Q.a,0,'YXZ'));}F.thr=0;if(!heli)F.brake=F.onGround&&t-tO>3;if(t-tO>60&&t-wz>60&&!F.onGround){wz=t;hand=0;}if(t-tO>200)break;}
  else if(q.type==='spot'){if(G.ap)KT('KeyU');if(!hand||t-wz>12){hand=1;wz=t;const Q=q.ap,p=A.fromLocal(Q,-Q.len/2+q.tgt-25,0);F.onGround=false;F.gear=true;if(G.ap)KT('KeyU');zu(p.x,S.groundAt(p.x,p.z)+P.gearH+.5,p.z,P.Vref*.95,-Q.a,-.5);F.q.setFromEuler(new E(.06,-Q.a,0,'YXZ'));}F.thr=0;F.ail=0;}
  else if(q.type==='scoop'){F.gear=false;F.gearPos=0;F.onGround=false;const y=S.waterLevel(q.x,q.z)+(P.waterH||1)+1.5,a=(t-tO)*.05;zu(q.x+Math.sin(a)*120,y,q.z+Math.cos(a)*120,P.Vref*.95,a);}
  else if(q.type==='fire'){F.onGround=false;F.water=false;const h=80,v=55,tf=Math.sqrt(2*h/9.81)*.75;zu(q.x,S.groundAt(q.x,q.z)+h,q.z+v*tf,v,0);if(t-wz>3){wz=t;KT('Space');if(G.oi!==oi)zu(q.x,S.groundAt(q.x,q.z)+700,q.z,P.Vref*1.4,0);}}
  else if(q.type==='drop'){F.onGround=false;if(!hand||t-wz>40){hand=1;wz=t;const h=45,v=14;zu(q.x,S.groundAt(q.x,q.z)+h+P.bellyH,q.z+14,v,0);A.__simStep(1,1/60);KT('Space');}else{zu(q.x+Math.sin(t*.1)*900,S.groundAt(q.x,q.z)+500,q.z+Math.cos(t*.1)*900,P.Vref*1.4,t*.1+Math.PI/2);}}
  else if(q.type==='wland'){if(G.ap)KT('KeyU');F.gear=false;F.gearPos=0;F.thr=0;if(!hand){hand=1;F.onGround=false;let bw=0,bb=-1;for(let w=0;w<6.28;w+=.4){let n=0;for(let e=-400;e<700;e+=50)if(S.isLake(q.x-Math.sin(w)*e,q.z-Math.cos(w)*e))n++;if(n>bb){bb=n;bw=w;}}zu(q.x+Math.sin(bw)*250,S.waterLevel(q.x,q.z)+(P.waterH||1)+.4,q.z+Math.cos(bw)*250,P.Vref*.9,bw,-.4);F.q.setFromEuler(new E(.06,bw,0,'YXZ'));}if(t-tO>90&&t-wz>90){wz=t;hand=0;}}
  else if(q.type==='form'){F.onGround=false;const fm=G.form;if(fm&&fm.pos&&fm.fw){const r=new A.THREE.Vector3(-fm.fw.z,0,fm.fw.x).normalize(),s=fm.pos.clone().addScaledVector(fm.fw,-30).addScaledVector(r,20),y=Math.atan2(-fm.fw.x,-fm.fw.z);zu(s.x,s.y,s.z,fm.v,y);}}
  A.__simStep(1,dt);t+=dt;
 }else if(q.type==='show'){o.push('Flugshow: von Hand');break;}
 else{// Autopilot: Start, Ringe, Landung
  if(F.onGround&&!(q.type==='land'&&G.lastTouch&&G.lastTouch.ap===q.ap)){if(!hand&&G.oi>0&&G.obj[G.oi-1].type==='hland'){hand=1;let b=0,bh=1e9;for(let w=0;w<6.28;w+=.13){let h=0;for(const e of[300,700,1200,2000])h=Math.max(h,(S.groundAt(F.pos.x-Math.sin(w)*e,F.pos.z-Math.cos(w)*e)-F.pos.y)/e);if(h<bh){bh=h;b=w;}}F.vel.set(0,0,0);F.q.setFromEuler(new E(0,b,0,'YXZ'));}F.brake=false;F.thr=1;if(G.atGate){G.atGate=false;}if(F.flaps<1&&P.flapNames)F.flaps=1;if(F.vel.length()>=P.Vr)A.K.add('ArrowDown');A.__simStep(1,1/30);t+=1/30;if(t-tO>200)break;continue;}
  if(G.gearStuck&&t>20){if(t-wz>6){wz=t;KT('KeyG');}}A.K.delete('ArrowDown');const ag=F.pos.y-S.groundAt(F.pos.x,F.pos.z);if(!F.onGround&&!G.ap){if(ag<P.gearH+30&&q.type!=='land'){F.thr=1;A.K.add('ArrowDown');A.__simStep(1,1/30);A.K.delete('ArrowDown');t+=1/30;continue;}A.apEngage(true);}
  if(F.onGround&&!G.ap){F.thr=0;F.brake=true;}
  A.__simStep(1,dt);t+=dt;}
 if(Math.floor(t/3)!==Math.floor((t-dt)/3)){const a=G.ap||{},p=G.path&&G.path[a.pi];(window.__sp=window.__sp&&window.__sp.id===ID?window.__sp:Object.assign([],{id:ID})).push([Math.round(t),'ag'+Math.round(F.pos.y-S.groundAt(F.pos.x,F.pos.z)),'y'+Math.round(F.pos.y),p?'py'+Math.round(p.y):'','ex'+Math.round(a.ex||0),'b'+Math.round((F.bank||0)*57),'v'+Math.round(F.vel.length()),'thr'+F.thr.toFixed(1),'fl'+F.flaps,a.kr?'KR':'',a.pullT!=null&&G.t-a.pullT<1?'PULL':'',a.krD?'D'+Math.round(a.krD):'',a.zl&&a.zl.length?'WP'+a.zl.length+':'+Math.round(Math.hypot(a.zl[0].x-F.pos.x,a.zl[0].z-F.pos.z))+'/'+Math.round(a.zl[0].y):'','x'+Math.round(F.pos.x)+','+Math.round(F.pos.z),'alt'+Math.round(a.alt||0)].join(' '));}
 if(Math.round(t/dt)%1500===0)await new Promise(r=>setTimeout(r,0));if(performance.now()-T0>330000){o.push('Zeit um');break;}}
A.K.delete('ArrowDown');for(let i=0;i<60&&!G.done;i++){A.__simStep(1,1/20);}await new Promise(r=>setTimeout(r,F.crashed?3000:300));
const rb=document.getElementById('resbody'),tx=G.done&&rb?rb.innerText.replace(/\s+/g,' ').slice(0,330):'KEIN ERGEBNIS';
o.push(`Ziel ${G.oi}/${N} nach ${Math.round(t)} s ${F.crashed?'ABSTURZ '+(G.crashW||'')+' bei '+[F.pos.x,F.pos.y,F.pos.z].map(Math.round)+' Boden '+Math.round(S.groundAt(F.pos.x,F.pos.z)):''} AP ${G.ap?G.ap.mode:'aus'} v ${F.vel.length().toFixed(0)} | ${log.join(' ')}`.slice(0,700),'ERGEBNIS '+tx,F.crashed||!G.done?'SPUR '+(window.__sp||[]).slice(-@N).join(' | '):'','Fehler '+JSON.stringify(window.__OOPS||0).slice(0,200));
if(typeof A.showMenu==='function')A.showMenu();return o.join('\n');
