const R=A.renderer,r0=window.__r0||(window.__r0=R.render);R.render=()=>{};try{
document.getElementById('desk').style.display='none';delete window.__dbgCam;const alt=A.CK3.cur;A.startFlight({rev:false,weather:'fair',wind:'light',hour:13,plane:'@P',ap:'ZRH16',air:false,cold:true});
await new Promise(r=>setTimeout(r,1200));A.G.cam=1;await new Promise(r=>{const t=setInterval(()=>{if(A.CK3.cur&&A.CK3.cur!==alt&&A.CK3.cur.ok){clearInterval(t);r();}},100);setTimeout(r,40000);});
const c=A.CK3.cur;if(!c||!c.ok)return 'Cockpit nicht bereit';const G=A.G,F=G.F,X=c.A,act=c.C.act,aus=[];const lauf=s=>{for(let i=0;i<s*20;i++)X.step(F,G,0.05);};lauf(1);
const L=(X.LI.KALT||[]).map(q=>['K',q]).concat((X.LI.NACH||[]).map(q=>['N',q]),(X.LI.START||[]).map(q=>['S',q])).filter(q=>q[1]);let n=0,gut=0;
const ok=q=>{try{return !!q.ok(G,F);}catch(e){return 'FEHLER '+e.message;}};
for(const [k,q] of L){n++;const v=ok(q);const I=q.re?X.ids(q.re).filter(i=>i>0&&c.C.PICK.has(i)):[];let gez=null;try{A.CK3.zeig(q);gez=A.CK3.V.n;}catch(e){gez='zeig '+e.message;}
  if(v===true){gut++;if(!I.length&&q.re)aus.push(k+' «'+q.t+'» schon ok, kein Teil gefunden');continue;}
  let fertig=false,wie='';
const N=c.C.NODE,ks=Array.isArray(q.re)?q.re.map(k=>c.K.J.props.indexOf(k)).filter(i=>i>=0):[],wert=()=>ks.reduce((a,i)=>a+(+(N[i].v===true?1:N[i].v===false?0:N[i].v)||0),0),pr=[['Klick',id=>{act.down(id);lauf(0.15);act.up(id);}],['Rad+',id=>act.rast(id,1)],['Rad-',id=>act.rast(id,-1)]];
  if(!ks.length||I.length===1){for(const [w,f] of pr){for(let m=0;m<2&&!fertig;m++){let ge=false;for(const id of I){if(w==='Klick'&&!act.klick(id)||w!=='Klick'&&!act.dreh(id))continue;ge=true;f(id);lauf(0.4);if(ok(q)===true){fertig=true;break;}}if(ge&&!fertig){lauf(90);if(ok(q)===true)fertig=true;}}if(fertig)break;}}
  else for(const id of I){if(fertig)break;for(const [w,f] of pr){if(fertig)break;if(w==='Klick'&&!act.klick(id))continue;let best=wert();for(let m=0;m<4;m++){const v0=wert();f(id);lauf(0.4);if(ok(q)===true){fertig=true;wie=w;break;}const v1=wert();if(I.length>1&&v1>best)break;if(v1<v0&&I.length>1){f(id);lauf(0.4);if(ok(q)===true){fertig=true;wie=w;}break;}}if(I.length>1&&wert()>best)break;}}
  if(!fertig&&I.length){lauf(90);if(ok(q)===true)fertig=true;}
  if(!fertig){try{if(q.tun)q.tun();}catch(e){aus.push('tun '+e.message);}lauf(3);let z=ok(q)===true;if(!z){lauf(80);z=ok(q)===true;}aus.push(k+' «'+q.t+'» '+(z?'nur automatisch':'GEHT NICHT')+' · Teile '+I.length+' · Blick '+gez+(v&&v!==true?' '+v:''));if(z)gut++;}
  else gut++;}
lauf(5);return ['@P',gut+'/'+n,'Triebwerke '+JSON.stringify(X.S.run),F.cold&&F.cold.ok,...aus];}finally{R.render=r0;}
