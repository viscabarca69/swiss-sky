// Navigationsanzeige (ND) nach Airbus-Art für die 3D-Cockpits (16.0): ROSE und ARC, Flugweg, Wegpunkte, Flughäfen, Wind, Verkehr und Gelände.
const D=Math.PI/180;
const G='#0dc04b',W='#ffffff',C='#19c6e8',M='#f04bd6',A='#ff9a2e',Y='#f2e600';
export function drawND(x,S,o){// x: 2D-Kontext 768 × 768; o: {hdg,trk,gs,tas,wd,ws,range(NM),mode:'arc'|'rose'|'plan',pos:{x,z,y},route:[{x,z,n}],wp:{n,brg,dist,eta},apts,traffic,sel,terr,ap,font}
  const F=(z)=>`${z}px ckECAM,Arial`;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,768,768);const arc=o.mode==='arc',cx=384,cy=arc?640:392,R=arc?510:282,nm=o.range,sc=R/(nm*1852),up=o.mode==='plan'?0:o.hdg*D;
  const P=(X,Z)=>{const dx=(X-o.pos.x)*sc,dz=(Z-o.pos.z)*sc,c=Math.cos(-up),s=Math.sin(-up);return[cx+dx*c-dz*s,cy+dx*s+dz*c];};
  x.save();x.beginPath();if(arc){x.moveTo(cx,cy);x.arc(cx,cy,R,-Math.PI/2-0.98,-Math.PI/2+0.98);x.lineTo(cx+90,cy+100);x.lineTo(cx-90,cy+100);x.closePath();}else x.arc(cx,cy,R,0,7);x.clip();
  if(o.terr&&o.terr.cv){x.save();x.imageSmoothingEnabled=false;x.translate(cx,cy);x.rotate(-up);const t=o.terr,k=sc*t.w,p=[(t.x-o.pos.x)*sc,(t.z-o.pos.z)*sc];x.globalAlpha=0.85;x.drawImage(t.cv,p[0]-k/2,p[1]-k/2,k,k);x.restore();}
  // Flugplatz-Symbole
  x.lineWidth=2.5;x.font=F(20);x.textAlign='left';for(const a of o.apts){const q=P(a.x,a.z);if(q[0]<-20||q[0]>790||q[1]<-20||q[1]>790)continue;if(nm<=20){// Pisten massstäblich
      for(const r of a.rw){const e=P(r.x0,r.z0),f=P(r.x1,r.z1),dx=f[0]-e[0],dy=f[1]-e[1],l=Math.hypot(dx,dy)||1,w=5;x.strokeStyle=W;x.beginPath();for(const s of[-1,1]){x.moveTo(e[0]-dy/l*w*s,e[1]+dx/l*w*s);x.lineTo(f[0]-dy/l*w*s,f[1]+dx/l*w*s);}x.stroke();}}
    else{x.strokeStyle=M;x.beginPath();for(let i=0;i<4;i++){const an=i*Math.PI/4;x.moveTo(q[0]-Math.cos(an)*9,q[1]-Math.sin(an)*9);x.lineTo(q[0]+Math.cos(an)*9,q[1]+Math.sin(an)*9);}x.stroke();}
    x.fillStyle=nm<=20?W:M;x.fillText(a.n,q[0]+13,q[1]+20);}
  // Flugweg
  if(o.route.length){x.strokeStyle=o.nav?G:G;x.lineWidth=4;if(!o.nav)x.setLineDash([16,12]);x.beginPath();let z=P(o.pos.x,o.pos.z);x.moveTo(...z);for(const r of o.route){z=P(r.x,r.z);x.lineTo(...z);}x.stroke();x.setLineDash([]);
    x.font=F(22);o.route.forEach((r,i)=>{if(!r.n)return;const q=P(r.x,r.z);x.strokeStyle=x.fillStyle=i===o.act?W:G;x.lineWidth=3;x.beginPath();x.moveTo(q[0],q[1]-9);x.lineTo(q[0]+9,q[1]);x.lineTo(q[0],q[1]+9);x.lineTo(q[0]-9,q[1]);x.closePath();x.stroke();x.fillText(r.n,q[0]+14,q[1]-8);});}
  // Verkehr (TCAS)
  for(const t of o.traffic){const q=P(t.x,t.z),dh=Math.round((t.y-o.pos.y)*3.281/100);if(Math.abs(dh)>99)continue;const near=Math.hypot(t.x-o.pos.x,t.z-o.pos.z)<11000&&Math.abs(dh)<12;x.strokeStyle=x.fillStyle=W;x.lineWidth=2.5;x.beginPath();x.moveTo(q[0],q[1]-11);x.lineTo(q[0]+9,q[1]);x.lineTo(q[0],q[1]+11);x.lineTo(q[0]-9,q[1]);x.closePath();if(near)x.fill();x.stroke();x.font=F(19);x.textAlign='center';x.fillText((dh>=0?'+':'-')+String(Math.abs(dh)).padStart(2,'0'),q[0],q[1]+(dh>=0?-16:30));if(Math.abs(t.vs||0)>2.5){x.beginPath();const s=t.vs>0?-1:1;x.moveTo(q[0]+16,q[1]-9*s);x.lineTo(q[0]+16,q[1]+9*s);x.lineTo(q[0]+11,q[1]+3*s);x.moveTo(q[0]+16,q[1]+9*s);x.lineTo(q[0]+21,q[1]+3*s);x.stroke();}}
  x.restore();
  // Rose bzw. Bogen
  x.strokeStyle=x.fillStyle=W;x.lineWidth=2.5;x.beginPath();if(arc)x.arc(cx,cy,R,-Math.PI/2-0.98,-Math.PI/2+0.98);else x.arc(cx,cy,R,0,7);x.stroke();x.textAlign='center';
  for(let d=0;d<360;d+=5){const a=d*D-up;let q=((a/D+540)%360)-180;if(arc&&Math.abs(q)>56)continue;const l=d%10?12:22,s=Math.sin(a),c=-Math.cos(a);x.beginPath();x.moveTo(cx+s*R,cy+c*R);x.lineTo(cx+s*(R+l),cy+c*(R+l));x.stroke();if(d%(arc?10:30)===0){x.save();x.translate(cx+s*(R+(arc?46:44)),cy+c*(R+(arc?46:44)));x.rotate(a);x.font=F(d%30?22:32);x.fillText(String(d/10),0,d%30?8:11);x.restore();}q=0;}
  x.setLineDash([14,14]);x.lineWidth=2;for(const k of arc?[0.25,0.5,0.75]:[0.5]){x.beginPath();if(arc)x.arc(cx,cy,R*k,-Math.PI/2-(k<0.3?2.4:0.98),-Math.PI/2+(k<0.3?2.4:0.98));else x.arc(cx,cy,R*k,0,7);x.stroke();}x.setLineDash([]);
  x.fillStyle=C;x.font=F(22);if(arc){for(const[k,s]of[[0.5,1],[0.75,1],[0.5,-1],[0.75,-1]])x.fillText(fmt(nm*k),cx+s*Math.sin(1.08)*R*k,cy-Math.cos(1.08)*R*k+8);}else{x.fillText(fmt(nm/2),cx-R*0.38,cy+R*0.38);x.fillText(fmt(nm),cx-R*0.76,cy+R*0.76);}
  // gewählter Kurs, Track
  if(o.sel!=null&&o.mode!=='plan'){const a=((o.sel*D-up+3*Math.PI)%(2*Math.PI))-Math.PI;if(!arc||Math.abs(a)<0.98){x.save();x.translate(cx,cy);x.rotate(a);x.strokeStyle=C;x.lineWidth=3.5;x.beginPath();x.moveTo(0,-R);x.lineTo(-13,-R-24);x.lineTo(13,-R-24);x.closePath();x.stroke();x.restore();}else{x.fillStyle=C;x.font=F(28);x.fillText(String(Math.round(o.sel)).padStart(3,'0'),cx+Math.sign(a)*Math.sin(0.9)*R,cy-Math.cos(0.9)*R-40);}}
  if(o.gs>5&&o.mode!=='plan'){const a=((o.trk*D-up+3*Math.PI)%(2*Math.PI))-Math.PI;x.save();x.translate(cx,cy);x.rotate(a);x.strokeStyle=G;x.lineWidth=3.5;x.beginPath();x.moveTo(0,-R+1);x.lineTo(-9,-R+14);x.lineTo(0,-R+27);x.lineTo(9,-R+14);x.closePath();x.stroke();if(!o.nav){x.beginPath();x.moveTo(0,-40);x.lineTo(0,-R+27);x.stroke();}x.restore();}
  if(o.mode!=='plan'){x.strokeStyle=Y;x.lineWidth=5;x.beginPath();x.moveTo(cx,cy-R-30);x.lineTo(cx,cy-R+12);x.stroke();}
  // eigenes Flugzeug
  x.save();x.translate(cx,cy);if(o.mode==='plan')x.rotate(o.hdg*D);x.strokeStyle=Y;x.lineWidth=7;x.beginPath();x.moveTo(0,-32);x.lineTo(0,34);x.moveTo(-32,0);x.lineTo(32,0);x.moveTo(-13,27);x.lineTo(13,27);x.stroke();x.restore();
  // Ecken: GS/TAS, Wind, nächster Punkt
  x.textAlign='left';x.fillStyle=W;x.font=F(25);x.fillText('GS',14,34);x.fillText('TAS',118,34);x.fillStyle=G;x.font=F(31);x.fillText(o.gs<1?'0':String(Math.round(o.gs)),50,35);x.fillText(o.tas>60?String(Math.round(o.tas)):'---',172,35);
  if(o.tas>100&&o.ws>2){x.fillText(String(Math.round(o.wd)).padStart(3,'0')+'°/'+Math.round(o.ws),14,72);x.save();x.translate(38,112);x.rotate((o.wd+180)*D-up);x.strokeStyle=G;x.lineWidth=3;x.beginPath();x.moveTo(0,22);x.lineTo(0,-22);x.moveTo(-7,-12);x.lineTo(0,-22);x.lineTo(7,-12);x.stroke();x.restore();}else{x.fillText('---°/---',14,72);}
  if(o.wp){x.textAlign='right';x.fillStyle=W;x.font=F(30);x.fillText(o.wp.n,620,35);x.fillStyle=G;x.fillText(String(Math.round(o.wp.brg)).padStart(3,'0'),716,35);x.fillStyle=C;x.fillText('°',738,35);x.fillStyle=G;x.fillText(o.wp.dist<20?o.wp.dist.toFixed(1):String(Math.round(o.wp.dist)),706,72);x.fillStyle=C;x.font=F(24);x.fillText('NM',748,72);if(o.wp.eta){x.fillStyle=G;x.font=F(30);x.fillText(o.wp.eta,748,108);}}
  if(o.msg){x.textAlign='center';x.fillStyle=o.msgc||G;x.font=F(26);x.fillText(o.msg,384,756);}
  if(o.terr){x.textAlign='right';x.font=F(24);x.fillStyle=C;x.fillText('TERR',752,640);x.fillStyle=A;x.fillText(String(o.terr.max).padStart(3,'0'),752,672);x.fillStyle=G;x.fillText(String(o.terr.min).padStart(3,'0'),752,704);}
}
const fmt=v=>v<10&&v%1?v.toFixed(1):String(Math.round(v));
// Geländebild: Farben nach Höhe über dem Flugzeug (wie EGPWS): rot > 2000 ft darüber, gelb nahe, grün darunter
export function terrain(T,S,pos,range,gearDown){const n=T.n||(T.n=72);if(!T.cv){T.cv=document.createElement('canvas');T.cv.width=T.cv.height=n;T.x2=T.cv.getContext('2d');T.im=T.x2.createImageData(n,n);T.row=0;T.lo=1e9;T.hi=-1e9;}
  if(T.row===0){T.nx=pos.x;T.nz=pos.z;T.nw=range*1852*2.3;T.lo=1e9;T.hi=-1e9;}const d=T.im.data;for(let k=0;k<12&&T.row<n;k++,T.row++)for(let i=0;i<n;i++){const X=T.nx+(i/(n-1)-0.5)*T.nw,Z=T.nz+(T.row/(n-1)-0.5)*T.nw,h=S.heightAt(X,Z),r=(h-pos.y)*3.281,j=(T.row*n+i)*4;if(h>T.hi)T.hi=h;if(h<T.lo)T.lo=h;let c=null;const dt=(i*7+T.row*13)%16;
    if(r>2000)c=[230,40,30,15];else if(r>1000)c=[235,200,30,14];else if(r>(gearDown?-250:-500))c=[225,190,30,8];else if(r>-1000)c=[20,190,70,9];else if(r>-2000)c=[20,170,60,4];
    if(c&&dt<c[3]){d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=255;}else d[j+3]=0;}
  if(T.row>=n){T.x2.putImageData(T.im,0,0);T.x=T.nx;T.z=T.nz;T.w=T.nw;T.max=Math.round(T.hi*3.281/100);T.min=Math.max(0,Math.round(T.lo*3.281/100));T.row=0;T.ok=1;}return T.ok?T:null;}
