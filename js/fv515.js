// 17.13 (165, Luis: «feuerwehrflugzeug sieht nicht realistisch aus»): Aussenansicht des Feuervogels FV-515 nach Fotos (ref/fv515).
// Die Form des FlightGear-Modells stimmt (V-Boden, Stufe, ausladender Bug). Neu: scharfe Kimmkante, eigene Lackierung in Metern statt der
// Rohr-Abwicklung der Linienjets, Bleche und Nieten, Flügel mit Enteisungsmatten und Spanten, Schöpfrohre, Spritzleiste, Antennen, Scheibenwischer.
import * as THREE from 'three';
const ROT='#cf3a17',DUNKEL='#26282c',ORANGE='#ffa21f',WEISS='#f1f0ea',Q={},V3=THREE.Vector3;
const merk=(k,f)=>Q[k]||(Q[k]=f());
// Felder der Rumpftextur [Breite 19,5 m ab z=-7,75]: y-Bereich in Anteilen der Höhe
const Z0=-7.75,ZL=19.5,FH=2048,SY=150,F={L:0,R:578,T:1156,B:1576},YT=2.15;
const lage=(x,y,z,nx,ny)=>{const s=Math.abs(nx)>.42&&ny>-.4&&ny<Math.abs(nx)*.95?(nx<0?'L':'R'):ny>0?'T':'B';const u=(s==='R'?ZL-(z-Z0):z-Z0)/ZL,v=s==='L'||s==='R'?Math.min(574,Math.max(3,(YT-y)*SY)):Math.min(416,Math.max(4,(x+1.4)*SY));return[u,1-(F[s]+v)/FH];};
// Höhe der Kimmkante (unterer Rand der Seitenwand) über die Länge, aus dem Netz gemessen
function kimm(g){const p=g.attributes.position,N=80,K=new Float32Array(N).fill(9),a=new V3(),b=new V3(),c=new V3(),n=new V3();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();if(Math.abs(n.x)<.42||n.y<-.4||n.y>.6)continue;for(const [q,r] of [[a,b],[b,c],[c,a]])for(let k=0;k<=30;k++){const t=k/30,z=q.z+(r.z-q.z)*t,j=(z-Z0)/ZL*N|0;if(j>=0&&j<N)K[j]=Math.min(K[j],q.y+(r.y-q.y)*t);}}
  for(let j=1;j<N;j++)if(K[j]>8)K[j]=K[j-1];for(let q=0;q<2;q++){const o=K.slice();for(let j=1;j<N-1;j++)K[j]=(o[j-1]+2*o[j]+o[j+1])/4;}return z=>{const t=Math.max(0,Math.min(N-1.001,(z-Z0)/ZL*N-.5)),j=t|0;return K[j]+(K[j+1]-K[j])*(t-j);};}
const niet=(x,x0,y0,x1,y1,d,al=.16,r=1)=>{const l=Math.hypot(x1-x0,y1-y0),n=Math.floor(l/d);x.fillStyle=`rgba(20,14,12,${al})`;for(let i=0;i<=n;i++){const t=i/n;x.fillRect(x0+(x1-x0)*t-r/2,y0+(y1-y0)*t-r/2,r,r);}};
function rumpfBild(CT,kz,sign){return CT(4096,FH,(x,w,h)=>{const s=w/4096,sx=w/ZL,sy=SY*h/FH;x.fillStyle=ROT;x.fillRect(0,0,w,h);
  for(const f of ['L','R']){x.save();x.beginPath();x.rect(0,F[f]*h/FH,w,578*h/FH);x.clip();const X=z=>f==='L'?(z-Z0)*sx:w-(z-Z0)*sx,Y=y=>F[f]*h/FH+(YT-y)*sy,m=f==='L'?1:-1;
    const zug=(d,z0=-7.7,z1=11.7)=>{for(let z=z0;z<=z1+.01;z+=.1)x[z===z0?'moveTo':'lineTo'](X(z),Y(kz(z)+(typeof d==='function'?d(z):d)));},band=(d0,d1,c,z0,z1)=>{x.beginPath();zug(d1,z0,z1);const E=[];for(let z=z1??11.7;z>=(z0??-7.7)-.01;z-=.1)E.push([X(z),Y(kz(z)+(typeof d0==='function'?d0(z):d0))]);for(const e of E)x.lineTo(...e);x.closePath();x.fillStyle=c;x.fill();};
    // dunkles Unterwasserschiff mit zwei Zierlinien, die der Kimm bis in die Bugspitze folgen
    const k=z=>.02+.2*Math.min(1,Math.max(0,(z+7.5)/2.2));band(-.6,k,DUNKEL);band(z=>k(z),z=>k(z)+.035+.02*k(z),WEISS);band(z=>k(z)+.06,z=>k(z)+.06+.55*k(z),ORANGE);
    // Blendschutz: schwarze Bugspitze
    x.fillStyle='#17181a';x.beginPath();x.moveTo(X(-7.8),Y(1.2));x.lineTo(X(-6.15),Y(1.2));x.lineTo(X(-6.3),Y(.86));x.lineTo(X(-7.38),Y(.12));x.lineTo(X(-7.42),Y(-.6));x.lineTo(X(-7.8),Y(-.6));x.fill();
    // Blechstösse und Nietreihen
    for(const y of [1.12,.34,-.42]){x.fillStyle='rgba(30,12,8,.16)';x.fillRect(X(f==='L'?-6.2:11.6),Y(y),17.8*sx,1.4*s);x.fillStyle='rgba(255,220,200,.10)';x.fillRect(X(f==='L'?-6.2:11.6),Y(y)+1.5*s,17.8*sx,1.2*s);niet(x,X(-6.2),Y(y+.035),X(11.6),Y(y+.035),9*s,.2,1.6*s);niet(x,X(-6.2),Y(y-.035),X(11.6),Y(y-.035),9*s,.2,1.6*s);}
    for(let z=-5.6;z<11.4;z+=1.13){x.fillStyle='rgba(30,12,8,.13)';x.fillRect(X(z),Y(1.7),1.4*s,3.2*sy);niet(x,X(z)+5*s,Y(1.6),X(z)+5*s,Y(-1.3),7*s,.2,1.6*s);}
    // Türen und Luken: Gummidichtung, Griff, Schild
    const luke=(z0,y0,b,hh,r,{rahmen=WEISS,griff=1,text='',dick=.03}={})=>{const xx=Math.min(X(z0),X(z0+b)),bw=b*sx;x.beginPath();x.roundRect(xx-.05*sx,Y(y0+hh)-.05*sy,bw+.1*sx,(hh+.1)*sy,r*sx+.05*sx);x.strokeStyle=rahmen;x.lineWidth=.035*sx;if(rahmen)x.stroke();x.beginPath();x.roundRect(xx,Y(y0+hh),bw,hh*sy,r*sx);x.strokeStyle='#121212';x.lineWidth=dick*sx;x.stroke();
      if(griff){const gx=X(z0+b*.86);x.fillStyle='#17181a';x.beginPath();x.roundRect(gx-.09*sx,Y(y0+hh*.47)-.035*sy,.18*sx,.07*sy,3*s);x.fill();x.fillStyle='#c9ced4';x.fillRect(gx-.07*sx,Y(y0+hh*.47)-.012*sy,.14*sx,.024*sy);}
      if(text){x.save();x.translate(X(z0+b/2),Y(y0+hh+.12));x.scale(1,sy/sx);x.font=`700 ${.075*sx}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=WEISS;x.fillText(text,0,0);x.restore();}};
    if(f==='L')luke(-4.14,-.34,1,1.33,.12,{text:'EINSTIEG'});
    luke(3.66,-.06,.92,1.1,.1,{text:'NOTAUSGANG'});
    luke(-6.0,-.3,.34,.42,.03,{rahmen:'',dick:.012,griff:0});luke(2.35,-.62,.46,.34,.03,{rahmen:'',dick:.012,griff:0});luke(5.15,-.42,.5,.36,.03,{rahmen:'',dick:.012,griff:0});luke(8.3,.1,.42,.5,.04,{rahmen:'',dick:.012,griff:0});
    // Lüftungsgitter, statische Öffnung, Schneidemarken für die Rettung
    x.fillStyle='rgba(18,14,12,.85)';for(let i=0;i<7;i++)x.fillRect(Math.min(X(1.72),X(2.18)),Y(.98-i*.055),.46*sx,.026*sy);
    x.fillStyle='#b9bdc2';x.beginPath();x.arc(X(-5.35),Y(.22),.07*sx,0,7);x.fill();x.fillStyle='#111';for(const [a,b] of [[-.02,0],[.02,0],[0,.025]]){x.beginPath();x.arc(X(-5.35+a),Y(.22+b),2*s,0,7);x.fill();}
    x.strokeStyle=ORANGE;x.lineWidth=.028*sx;for(const [a,b,e,g] of [[-2.7,1.42,1,-1],[-1.75,1.42,-1,-1],[-2.7,.86,1,1],[-1.75,.86,-1,1]]){x.beginPath();x.moveTo(X(a+e*.16),Y(b));x.lineTo(X(a),Y(b));x.lineTo(X(a),Y(b+g*.13));x.stroke();}
    const tx=(t,z,y,hh,c,al='left',ft='800',sp=0)=>{x.save();x.translate(X(z),Y(y));x.scale(1,sy/sx);x.font=`${ft} ${hh*1.38*sx}px Arial`;if('letterSpacing' in x)x.letterSpacing=sp*sx+'px';x.textAlign=f==='L'?al:al==='left'?'right':al==='right'?'left':al;x.textBaseline='middle';x.fillStyle=c;x.fillText(t,0,0);x.restore();};
    tx('SCHNEIDEN',-2.22,1.14,.06,ORANGE,'center','700');
    // Beschriftung vor dem Fahrwerkschacht, damit das Bein sie nicht verdeckt
    {const g=.78,za=f==='L'?-2.92:-.02,xx=X(za),yy=Y(.24);x.fillStyle=ORANGE;x.beginPath();x.roundRect(xx,yy,g*sx,g*sy,.13*sx);x.fill();x.fillStyle=WEISS;x.beginPath();const e=(a,b)=>[xx+a*g*sx,yy+b*g*sy];x.moveTo(...e(.13,.78));x.lineTo(...e(.37,.3));x.lineTo(...e(.5,.52));x.lineTo(...e(.61,.38));x.lineTo(...e(.87,.78));x.fill();
      x.save();x.translate(xx+(g+.14)*sx,yy);x.scale(1,sy/sx);x.fillStyle=WEISS;x.textBaseline='alphabetic';x.textAlign='left';x.font=`800 ${.6*sx}px Arial`;x.fillText('LUIS',0,.445*sx,1.9*sx);x.font=`700 ${.285*sx}px Arial`;x.fillText('FEUERWEHR',0,.76*sx,1.9*sx);x.restore();}
    tx('515',-5.0,-.28,.42,WEISS,'center','800');tx(sign,7.1,.42,.36,WEISS,'center','800',.02);
    for(const z of [-3.64,3.96])tx('ZIEHEN · DREHEN',z+.0,-.43+(z>0?.27:0),.035,WEISS,'center','600');
    tx('NICHT BETRETEN',9.6,-.05,.05,'rgba(255,255,255,.8)','center','600');tx('KRAFTSTOFF AVTUR',2.58,-.2,.045,'rgba(255,255,255,.85)','center','600');
    // Wasserspuren unter Türen und an der Kimm
    for(let i=0;i<70;i++){const z=-6+Math.random()*16,l=.15+Math.random()*.5,y=kz(z)+.35+Math.random()*.5,g=x.createLinearGradient(0,Y(y),0,Y(y-l));g.addColorStop(0,'rgba(40,20,14,0)');g.addColorStop(.3,'rgba(40,20,14,.07)');g.addColorStop(1,'rgba(40,20,14,0)');x.fillStyle=g;x.fillRect(X(z),Y(y),(1+Math.random()*4)*s,l*sy);}
    x.restore();}
  // Oberseite (T) und Boden (B)
  const Xz=z=>(z-Z0)*sx,yT=v=>F.T*h/FH+(v+1.4)*sy,yB=v=>F.B*h/FH+(v+1.4)*sy;
  x.fillStyle='#17181a';x.fillRect(0,yT(-1.4),Xz(-6.05),2.8*sy);for(const v of [-.62,.62]){x.fillStyle='rgba(30,12,8,.2)';x.fillRect(Xz(-4.4),yT(v),15*sx,1.4*s);niet(x,Xz(-4.4),yT(v)+4*s,Xz(10.6),yT(v)+4*s,9*s,.2,1.6*s);}
  for(let z=-4.47;z<11;z+=1.13){x.fillStyle='rgba(30,12,8,.13)';x.fillRect(Xz(z),yT(-1.3),1.4*s,2.6*sy);niet(x,Xz(z)+5*s,yT(-1.3),Xz(z)+5*s,yT(1.3),7*s,.2,1.6*s);}
  x.strokeStyle='#121212';x.lineWidth=.03*sx;x.beginPath();x.roundRect(Xz(-4.35),yT(-.34),.7*sx,.68*sy,.08*sx);x.stroke();x.strokeStyle='rgba(20,20,20,.7)';x.setLineDash([.12*sx,.08*sx]);x.lineWidth=.03*sx;for(const v of [-.95,.95]){x.beginPath();x.moveTo(Xz(-3.3),yT(v));x.lineTo(Xz(7.2),yT(v));x.stroke();}x.setLineDash([]);
  x.fillStyle=DUNKEL;x.fillRect(0,F.B*h/FH,w,420*h/FH);x.fillStyle='#17181a';x.fillRect(0,F.B*h/FH,Xz(-7.42),420*h/FH);
  for(const v of [-.95,-.45,.45,.95]){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(Xz(-6.5),yB(v),18*sx,1.6*s);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(Xz(-6.5),yB(v)+1.6*s,18*sx,1.4*s);niet(x,Xz(-6.5),yB(v)+5*s,Xz(11.4),yB(v)+5*s,8*s,.4,1.8*s);}
  for(let z=-6.7;z<11.4;z+=.56){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(Xz(z),yB(-1.35),1.4*s,2.7*sy);niet(x,Xz(z)+4*s,yB(-1.35),Xz(z)+4*s,yB(1.35),7*s,.35,1.6*s);}
  x.fillStyle='#8b9096';x.fillRect(Xz(-7),yB(-.035),18.4*sx,.07*sy);/* Kielschiene */for(const v of [-.93,-.53,.53,.93]){x.strokeStyle='rgba(190,60,30,.9)';x.lineWidth=.03*sx;x.strokeRect(Xz(-.77),yB(v)-.17*sy,1.48*sx,.34*sy);}
  for(let i=0;i<260;i++){const z=-7+Math.random()*18,v=-1.3+Math.random()*2.6;x.fillStyle=`rgba(${Math.random()<.6?'170,168,160':'10,10,10'},${.03+Math.random()*.06})`;x.fillRect(Xz(z),yB(v),(.2+Math.random()*1.4)*sx,(1+Math.random()*3)*s);}});}
// Flügel und Höhenflosse: Draufsicht oben/unten in Metern
const BX=28.9,TH=1280,TW=4096,fl=(x,z,ob)=>[(x+BX/2)/BX,1-((ob?0:512)+Math.min(508,Math.max(4,(z+1.5)*122)))/TH],hs=(x,z,ob)=>[((ob?0:2048)+20+(x+5.5)/11*2008)/TW,1-(1024+Math.min(253,Math.max(3,(z-8.35)*88)))/TH];
function fluegelBild(CT,sign){return CT(TW,TH,(x,w,h)=>{const s=w/TW,sx=w/BX,sz=122*h/TH;x.fillStyle='#e4e3dd';x.fillRect(0,0,w,h);
  for(const ob of [1,0]){const X=v=>(v+BX/2)*sx,Y=z=>((ob?0:512)/TH)*h+(z+1.5)*sz;x.save();x.beginPath();x.rect(0,Y(-1.5),w,512*h/TH);x.clip();
    for(const m of [-1,1]){const R=(a,b,c)=>{x.fillStyle=c;x.fillRect(Math.min(X(m*a),X(m*b)),Y(-1.5),Math.abs(b-a)*sx,512*h/TH);};R(10.3,14.5,ROT);R(10.02,10.3,ORANGE);R(9.93,10.02,WEISS);R(9.6,9.93,DUNKEL);
      // Enteisungsmatten an der Vorderkante, Abgasspur hinter dem Triebwerk
      x.fillStyle='#17181a';x.fillRect(Math.min(X(m*4.25),X(m*13.7)),Y(-1.5),9.45*sx,.36*sz);for(let a=5.4;a<13.6;a+=1.18){x.fillStyle='#4a4d52';x.fillRect(X(m*a),Y(-1.5),2*s,.36*sz);}
      if(ob){const g=x.createLinearGradient(0,Y(.8),0,Y(2.7));g.addColorStop(0,'rgba(40,34,30,0)');g.addColorStop(.35,'rgba(40,34,30,.34)');g.addColorStop(1,'rgba(40,34,30,.12)');x.fillStyle=g;x.fillRect(X(m*3.42)-.34*sx,Y(.8),.68*sx,1.9*sz);}}
    // Rippen, Holme, Nieten
    for(let a=-14;a<=14;a+=.62){x.fillStyle='rgba(30,30,34,.12)';x.fillRect(X(a),Y(-1.1),1.3*s,2.75*sz);niet(x,X(a)+3*s,Y(-1.1),X(a)+3*s,Y(1.6),6*s,.17,1.5*s);}
    for(const z of [-1.12,-.55,.5,1.1]){x.fillStyle='rgba(30,30,34,.26)';x.fillRect(0,Y(z),w,1.6*s);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,Y(z)+1.7*s,w,1.2*s);niet(x,0,Y(z)+5*s,w,Y(z)+5*s,7*s,.2,1.6*s);}
    for(const m of [-1,1])for(const [a,z,b,t] of [[5.6,-.2,.5,.34],[7.4,-.2,.5,.34],[8.6,.75,.36,.24],[11.6,-.2,.44,.3],[12.8,.1,.36,.26]]){x.strokeStyle='rgba(30,30,34,.5)';x.lineWidth=1.6*s;x.beginPath();x.roundRect(X(m*a)-b/2*sx,Y(z),b*sx,t*sz,5*s);x.stroke();if(ob&&a<8){x.beginPath();x.arc(X(m*a),Y(z+t/2),.09*sx,0,7);x.fillStyle='#b9bdc2';x.fill();x.stroke();}}
    const tx=(t,a,z,hh,c,rot=0)=>{x.save();x.translate(X(a),Y(z));x.scale(1,sz/sx);x.rotate(rot);x.font=`800 ${hh*1.38*sx}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,0,0);x.restore();};
    if(ob){x.strokeStyle='#17181a';x.lineWidth=.045*sx;x.setLineDash([.16*sx,.1*sx]);for(const m of [-1,1]){x.beginPath();x.moveTo(X(m*1.5),Y(1.02));x.lineTo(X(m*9),Y(1.02));x.stroke();}x.setLineDash([]);for(const a of [-7,-4.9,4.9,7])tx('NICHT BETRETEN',a,1.35,.07,'#b32414',a>0?0:0);tx(sign,6.95,.18,.62,DUNKEL);}
    else{x.save();x.translate(X(-6.95),Y(.25));x.scale(-1,1);x.translate(-X(-6.95),-Y(.25));tx(sign,-6.95,.25,.72,DUNKEL);x.restore();}
    x.restore();}
  for(const ob of [1,0]){const X=v=>((ob?0:2048)+20+(v+5.5)/11*2008)*s,Y=z=>(1024+(z-8.35)*88)/TH*h,hx=2008/11*s,hz=88/TH*h;x.save();x.beginPath();x.rect((ob?0:2048)*s,Y(8.35),2048*s,256/TH*h);x.clip();for(const m of [-1,1]){x.fillStyle=ROT;x.fillRect(Math.min(X(m*3.9),X(m*5.6)),Y(8.3),1.7*hx,3*hz);x.fillStyle=ORANGE;x.fillRect(Math.min(X(m*3.74),X(m*3.9)),Y(8.3),.16*hx,3*hz);}
    x.fillStyle='#17181a';x.fillRect(X(-5.1),Y(8.3),10.2*hx,.34*hz);for(let a=-5;a<=5;a+=.6){x.fillStyle='rgba(30,30,34,.13)';x.fillRect(X(a),Y(8.7),1.3*s,2.5*hz);niet(x,X(a)+3*s,Y(8.7),X(a)+3*s,Y(11.2),6*s,.17,1.5*s);}for(const z of [8.72,9.3,9.95]){x.fillStyle='rgba(30,30,34,.26)';x.fillRect(X(-5.5),Y(z),11*hx,1.6*s);}x.restore();}});}
// Gondeln und Schwimmer: Seitenansicht und Draufsicht
const GW=1024,gd=(x,y,z,nx,ny)=>{const s=Math.abs(nx)>Math.abs(ny)*.8;return s?[(z+2.95)/5.15,1-Math.min(.33,Math.max(.002,(3.15-y)/1.72*.332))]:[(z+2.95)/5.15,1-(.335+Math.min(.16,Math.max(.002,(Math.abs(x)-2.85)/1.12*.16)))-(ny<0?.165:0)];},sw=(x,y,z)=>[(z+1.3)/3.1,1-(.675+Math.min(.32,Math.max(.003,(1.65-y)/1.92*.32)))];
function gondelBild(CT){return CT(GW,GW,(x,w,h)=>{const s=w/GW,sx=w/5.15,sy=.332*h/1.72,X=z=>(z+2.95)*sx,Y=y=>(3.15-y)*sy;x.fillStyle=ROT;x.fillRect(0,0,w,h);
  // Seite: Einlauflippe, Deckel mit Schnappverschlüssen, Lufteinläufe, Zierlinie, Russ
  x.strokeStyle='rgba(25,12,8,.55)';x.lineWidth=1.5*s;const D=(a,b,c,d,r=.05)=>{x.beginPath();x.roundRect(X(a),Y(d),(c-a)*sx,(d-b)*sy,r*sx);x.stroke();x.fillStyle='#17181a';for(const u of [.18,.5,.82]){x.fillRect(X(a+(c-a)*u)-3*s,Y(b)-2*s,6*s,4*s);x.fillRect(X(a+(c-a)*u)-3*s,Y(d)-2*s,6*s,4*s);}};
  D(-2.35,2.05,-1.15,2.92);D(-1.05,2.05,-.1,2.95);D(-1.9,1.62,-1.0,1.98);D(.05,2.15,.95,2.9);D(-.55,1.7,.3,1.98);
  x.fillStyle='rgba(12,10,10,.92)';for(const [a,b] of [[-1.72,2.62],[-1.32,2.62],[-.7,2.3]]){x.beginPath();x.moveTo(X(a),Y(b));x.lineTo(X(a+.2),Y(b+.055));x.lineTo(X(a+.2),Y(b-.055));x.fill();}for(let i=0;i<5;i++)x.fillRect(X(.2),Y(2.68-i*.05),.4*sx,.022*sy);
  x.fillStyle=ORANGE;x.fillRect(X(-2.6),Y(2.0),4.7*sx,.045*sy);x.fillStyle='#17181a';x.fillRect(X(-2.95),Y(2.16),.16*sx,.75*sy);x.fillRect(X(-2.95),Y(3.15),.09*sx,1.0*sy);
  {const g=x.createLinearGradient(X(1),0,X(2.2),0);g.addColorStop(0,'rgba(25,20,18,0)');g.addColorStop(1,'rgba(25,20,18,.6)');x.fillStyle=g;x.fillRect(X(1),0,1.2*sx,.332*h);}
  niet(x,X(-2.5),Y(2.98),X(1.8),Y(2.98),6*s,.3,1.5*s);niet(x,X(-2.5),Y(1.99),X(1.8),Y(1.99),6*s,.3,1.5*s);for(const z of [-2.42,-1.1,0,1])niet(x,X(z),Y(3.1),X(z),Y(1.5),6*s,.28,1.5*s);
  {const g=x.createLinearGradient(X(.7),0,X(2.2),0);g.addColorStop(0,'rgba(25,20,18,0)');g.addColorStop(1,'rgba(25,20,18,.6)');x.fillStyle=g;x.fillRect(X(.7),.335*h,1.5*sx,.33*h);x.fillStyle='rgba(25,12,8,.3)';for(const z of [-2.4,-1.1,0,1])x.fillRect(X(z),.335*h,1.4*s,.33*h);x.fillStyle='#17181a';x.fillRect(0,.335*h,.1*sx,.33*h);}
  // Schwimmer: unten dunkel, Zierlinie, Bleche
  const qx=w/3.1,qy=.32*h/1.92,A=z=>(z+1.3)*qx,B=y=>.675*h+(1.65-y)*qy;x.fillStyle=DUNKEL;x.fillRect(0,B(.1),w,.4*qy);x.fillStyle=WEISS;x.fillRect(0,B(.125),w,.025*qy);x.fillStyle=ORANGE;x.fillRect(0,B(.2),w,.06*qy);for(let z=-.9;z<1.7;z+=.42){x.fillStyle='rgba(25,12,8,.3)';x.fillRect(A(z),B(1.6),1.4*s,1.9*qy);niet(x,A(z)+4*s,B(.6),A(z)+4*s,B(-.2),6*s,.35,1.6*s);}});}
const uvs=(g0,f)=>{const g=g0.index?g0.toNonIndexed():g0.clone(),p=g.attributes.position,u=new Float32Array(p.count*2),a=new V3(),b=new V3(),c=new V3(),n=new V3();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();[a,b,c].forEach((q,e)=>{const r=f(q,n);u[(i+e)*2]=r[0];u[(i+e)*2+1]=r[1];});}g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.userData={...g0.userData};return g;};
const UV={skin:(q,n)=>lage(q.x,q.y,q.z,n.x,n.y),wing:(q,n)=>fl(q.x,q.z,n.y>0),stab:(q,n)=>hs(q.x,q.z,n.y>0),nac:(q,n)=>Math.abs(q.x)>9?sw(q.x,q.y,q.z):gd(q.x,q.y,q.z,n.x,n.y)};
export function feuervogel(body,parts,{AI=false,CT,teile,sign='HB-FLV'}){// teile: [Name, Art, Umriss] – Netze werden über ihren Umriss wiedererkannt (Klappen hängen in eigenen Gruppen)
  body.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(body.matrixWorld).invert(),M4=new THREE.Matrix4(),A=AI?'a':'',ct=(w,h,f)=>CT(AI?w/4:w,AI?h/4:h,f);let rumpf=null;const L=[];body.traverse(o=>{if(!o.isMesh)return;const B=new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position.isInterleavedBufferAttribute?o.geometry.attributes.position:o.geometry.attributes.position.clone().applyMatrix4(M4.multiplyMatrices(inv,o.matrixWorld))),q=[...B.min.toArray(),...B.max.toArray()],t=o.material.transparent?null:teile.find(t=>t[2].every((v,i)=>Math.abs(v-q[i])<.03));if(t){L.push([o,t]);if(t[0]==='fuselage')rumpf=o;}});if(!rumpf)return;
  const rg=merk('rg',()=>rumpf.geometry.index?rumpf.geometry.toNonIndexed():rumpf.geometry),kz=merk('kz',()=>kimm(rg)),T={skin:()=>merk('tr'+A,()=>rumpfBild(ct,kz,sign)),wing:()=>merk('tf'+A,()=>fluegelBild(ct,sign)),nac:()=>merk('tg'+A,()=>gondelBild(ct))};T.stab=T.wing;
  const mat=(m0,k)=>merk(k+A+(m0.vertexColors?1:0),()=>{const m=new THREE.MeshPhysicalMaterial({color:0xffffff,map:T[k](),roughness:k==='wing'?.42:.34,metalness:.06,clearcoat:k==='wing'?.25:.5,clearcoatRoughness:.22,vertexColors:!!m0.vertexColors,envMapIntensity:.85});m.userData.lack=1;return m;});
  for(const [o,[n,k]] of L){const key='g'+n+'|'+o.geometry.uuid;const g=merk(key,()=>{M4.multiplyMatrices(inv,o.matrixWorld);const w=o.geometry.clone().applyMatrix4(M4),u=uvs(w,UV[k]),r=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();r.setAttribute('uv',u.attributes.uv);return r;});o.geometry=g;o.material=mat(o.material,k==='stab'?'wing':k);}
  if(AI)return;
  const S=THREE.MeshStandardMaterial,alu=merk('alu',()=>new S({color:0xc4c8cc,roughness:.32,metalness:.85})),schw=merk('schw',()=>new S({color:0x191a1c,roughness:.7,metalness:.1})),rotM=merk('rot',()=>new S({color:new THREE.Color(ROT),roughness:.36,metalness:.08})),weiss=merk('ws',()=>new S({color:0xe9e8e2,roughness:.4,metalness:.05})),dk=merk('dk',()=>new S({color:new THREE.Color(DUNKEL),roughness:.45,metalness:.1})),rc=new THREE.Raycaster(),tm=merk('tm',()=>new THREE.Mesh(rg,new THREE.MeshBasicMaterial({side:2})));
  // Schacht und Klappenrückseiten dunkler (vorher helles Loch), Propellerhauben poliert
  body.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material,h=m.color&&m.color.getHex();if(h===0xd5d8ce&&m.map)o.material=merk('bay',()=>{const q=m.clone();q.color.set(0x74776f);q.emissiveIntensity=.05;return q;});else if(h===0xb9beb4&&m.side===1)o.material=merk('kb',()=>{const q=m.clone();q.color.set(0x5a5d60);return q;});else if(h===0xf3f4f5&&!m.map)o.material=merk('hb',()=>{const q=m.clone();q.color.set(0xc6cacf);q.metalness=.9;q.roughness=.24;return q;});});
  tm.updateMatrixWorld(true);const auf=(x,z,d=-1)=>{rc.set(new V3(x,d<0?5:-5,z),new V3(0,d,0));const h=rc.intersectObject(tm)[0];return h?h.point.y:null;},add=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;body.add(o);return o;};
  // Spritzleiste entlang der Kimm vom Bug bis zur Stufe: dreikantiges Profil, steht 5 cm vor
  add(merk('leiste',()=>{const P=[];for(let z=-7.35;z<=.5;z+=.12){const y=kz(z)+.012;rc.set(new V3(-5,y+.03,z),new V3(1,0,0));const h=rc.intersectObject(tm)[0];if(h)P.push([-h.point.x,y,z]);}const pos=[],idx=[];for(const m of [-1,1]){const b=pos.length/3;P.forEach(([x,y,z],i)=>{const e=Math.min(1,i/5)*.055;pos.push(m*(x-.015),y+.05,z,m*(x+e),y-.004,z,m*(x-.03),y-.03,z);});for(let i=0;i+1<P.length;i++)for(const [a,c] of [[0,1],[1,2]]){const q=[b+i*3+a,b+i*3+3+a,b+i*3+3+c,b+i*3+a,b+i*3+3+c,b+i*3+c];idx.push(...(m>0?q.reverse():q));}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const h=g.toNonIndexed();h.computeVertexNormals();return h;}),merk('lm',()=>{const m=alu.clone();m.side=2;return m;}));
  // Schleppring am Bug, Klampen, Staurohre, Scheibenwischer
  {const y=kz(-7.3);add(merk('ring',()=>new THREE.TorusGeometry(.055,.014,8,18)),alu,0,y+.1,-7.68).rotation.y=Math.PI/2;}
  for(const m of [-1,1]){for(const [z,q] of [[-5.3,.98],[7.6,.7]]){const g=merk('klampe'+z,()=>new THREE.CapsuleGeometry(.018,.16,4,8).rotateX(Math.PI/2));const y=auf(m*q,z);if(y!==null&&y>.3)add(g,alu,m*q,y+.045,z);}
    // Staurohr: Fuss und waagrechtes Rohr
    const z=-5.9,y=.62;rc.set(new V3(m*5,y,z),new V3(-m,0,0));const h=rc.intersectObject(tm)[0];if(h){const x=h.point.x;add(merk('stf',()=>new THREE.BoxGeometry(.16,.018,.07)),alu,x+m*.07,y,z);add(merk('str',()=>new THREE.CylinderGeometry(.013,.017,.3,10).rotateX(Math.PI/2)),alu,x+m*.15,y,z-.08);}
    // Wischerarm auf der Frontscheibe
    const a=new V3(m*.16,.93,-6.27),b=new V3(m*.52,1.24,-5.93),d=b.clone().sub(a),w=add(merk('wi',()=>new THREE.BoxGeometry(.014,.014,.55)),schw);w.position.copy(a).add(b).multiplyScalar(.5).add(new V3(0,.035,-.03));w.lookAt(body.localToWorld(b.clone().add(new V3(0,.035,-.03))));}
  // Antennen: Blätter, Satellitenkuppel, Drahtantenne zum Leitwerk
  const blatt=merk('blatt',()=>{const s=new THREE.Shape();s.moveTo(-.13,0);s.lineTo(.15,0);s.lineTo(.17,.3);s.lineTo(.07,.32);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2});return g.translate(0,0,-.011).rotateY(-Math.PI/2);});
  for(const [x,z,k] of [[0,-3.2,1],[.42,-2.5,.75],[0,4.4,1],[0,6.1,.8]]){const y=auf(x,z);if(y!==null){const o=add(blatt,weiss,x,y-.01,z);o.scale.setScalar(k);}}{const y=auf(-.4,-2.7);if(y!==null){const o=add(merk('kuppel',()=>new THREE.SphereGeometry(.17,20,10,0,7,0,1.4)),weiss,-.4,y-.02,-2.7);o.scale.set(1,.5,1.5);}}
  {const y=auf(0,3.1);if(y!==null){const a=new V3(0,y+.42,3.1),b=new V3(0,5.6,9.1),d=b.clone().sub(a),o=add(merk('draht',()=>new THREE.CylinderGeometry(.006,.006,1,5).rotateX(Math.PI/2)),schw);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.z=d.length();o.lookAt(body.localToWorld(b.clone()));o.castShadow=false;add(merk('mast',()=>new THREE.CylinderGeometry(.012,.02,.44,8)),schw,0,y+.21,3.1);}}
  // Spritzwasser-Abweiser unter dem Bug-Rumpf (roter Wulst vor der Stufe) und Handläufe
  for(const m of [-1,1]){const y=auf(m*1.12,-.05,1);if(y!==null){const o=add(merk('wulst',()=>new THREE.CapsuleGeometry(.12,1.25,6,14).rotateX(Math.PI/2)),dk,m*1.13,y-.02,-1.75);o.scale.set(1,.8,1);}}
  // Schöpfrohre hinter der Stufe: klappen beim Schöpfen aus
  parts.schoepf=[];for(const m of [-1,1]){const y=auf(m*.36,.95,1);if(y===null)continue;const P=new THREE.Group();P.position.set(m*.36,y+.03,.86);const a=new THREE.Mesh(merk('sr',()=>new THREE.BoxGeometry(.13,.3,.075).translate(0,-.13,.02)),alu),b=new THREE.Mesh(merk('sm',()=>new THREE.CylinderGeometry(.075,.06,.16,16,1,true).rotateX(Math.PI/2).translate(0,-.27,-.03)),merk('sm2',()=>{const q=alu.clone();q.side=2;return q;}));a.castShadow=b.castShadow=true;P.add(a,b);P.rotation.x=-1.45;body.add(P);parts.schoepf.push(P);add(merk('sg',()=>new THREE.BoxGeometry(.2,.012,.42)),schw,m*.36,y-.004,1.0);}
}
export function schoepfTakt(p,ziel,dt){for(const g of p.schoepf||[]){const z=ziel?0:-1.45;g.rotation.x+=(z-g.rotation.x)*Math.min(1,dt*2.6);}}
