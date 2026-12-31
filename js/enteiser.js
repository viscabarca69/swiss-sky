// 17.28 (Punkt 199): Enteiser am Standplatz. Kommt erst, wenn auf seiner Seite alle anderen Fahrzeuge weg sind, fährt von hinten an der Flügelspitze vorbei vor die Vorderkante,
// hebt den Arm über den Flügel, sprüht von der Spitze nach innen, legt den Arm ab und fährt rückwärts wieder hinaus. Der Wagen steht dabei immer vor dem Flügel, nur der Korb ist darüber.
// Koordinaten am Flugzeug: f = nach vorn, l = nach links; x = Abstand von der Rumpfmitte entlang des Flügels.
import * as THREE from 'three';
import {fahrzeug} from './fahrzeuge.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,weich=v=>{v=cl(v,0,1);return v*v*(3-2*v);};
const DREH=[0,3.05,2.6]/* Drehkranz am Wagen */,ARM=5.4/* fester Teil des Arms */,VOR=4.3/* Wagenmitte vor der Vorderkante */,MITTE=2.6/* Drehkranz hinter der Wagenmitte */;
// Föhn, Titlis und M-24: gerade Flügel, Vorderkante und Höhe
const KLEIN={foehn:{le:1.7,h:4.4,xi:9.2},titlis:{le:1.0,h:1.75,xi:2.6},m24:{le:.4,h:1.6,xi:2.6}};
export function fluegel(P,C){if(C){const W=C.wing,eo=C.eng[C.eng.length-1],w=Math.atan2(W.sweep,W.span),t=Math.tan((W.dih||5)*Math.PI/180);return{tip:W.x0+W.span,le:x=>-(W.z0+(x-W.x0)/W.span*W.sweep),w,h:x=>P.gearH+(W.y0||-C.R*.45)+(x-W.x0)*t,innen:eo.x+eo.r+1};}
  const K=KLEIN[P.id]||{le:.6,h:1.6,xi:3};return{tip:P.wingTip||8,le:()=>K.le,w:0,h:()=>K.h,innen:K.xi};}
// s = +1 links, −1 rechts. R = Rahmen am Flugzeug, F = fluegel()
export function createEnteiser({FA,R,F,s,hl,hoehe,y0,anfahrt,heim}){
  const cw=Math.cos(F.w),sw=Math.sin(F.w),bahn=x=>[F.le(x)+cw*VOR,s*(x+sw*VOR)]/* Fahrspur vor der Vorderkante */,xs=F.tip-1.2/* hier beginnt das Sprühen */,xb=Math.max(F.innen+cw*7.2-sw*VOR,F.tip*.55),xa=Math.max(xs,xb+1.2);/* der Wagen bleibt vor Triebwerk und Rumpf; bei kleinen Flugzeugen steht er ganz ausserhalb des Flügels */
  // Wagenmitte, wenn der Drehkranz auf Höhe x steht (Fahrtrichtung: nach innen, der Vorderkante entlang)
  const wagen=x=>{const [f,l]=bahn(x);return[f+sw*MITTE,l-s*cw*MITTE];};
  let f=null,ph=0,t=0,k=0,weg=null;const E={s,ph:()=>ph,fertig:false,frei:false,teil:0,duese:new THREE.Vector3(),ziel:new THREE.Vector3(),sprueht:false};
  const welt=L=>L.map(p=>R.p(p[0],p[1]));
  // Wege von hinten: neben der Flügelspitze nach vorn, dann in die Spur
  const wege=d=>{const l=Math.max(F.tip+d,xa+d-1),x=l-sw*VOR,e=bahn(x);return[[-hl-14,s*l],[F.le(F.tip)-9,s*l],[e[0]-.4,s*l],wagen(xa)];};
  E.start=()=>{for(const d of[4.2,3.2,5.5,7]){const P=welt(wege(d));if(FA.freiBis(P,1.5)>=FA.laenge(P)-.5){weg=P;break;}}if(!weg)return false;
    const an=anfahrt(...weg[0]),y=hoehe(...weg[0]);f=FA.nimm({typ:'enteiser',x:weg[0][0],y,z:weg[0][1],ry:R.ry});f.la=5.1;E.fz=f;
    const g=new THREE.Group(),a1=fahrzeug('eisarm'),a2=fahrzeug('eisarm2'),kb=fahrzeug('eiskorb');g.position.set(...DREH);g.rotation.order='YXZ';g.add(a1);a1.add(a2);a2.add(kb);kb.position.z=-ARM;f.m.add(g);E.arm={g,a1,a2,kb};stell(0);
    FA.fahr(f,[...(an?[{P:an,v:8,a:1.3}]:[]),{P:weg,v:5.4,a:1,warte:an?0:.2}],{});ph=1;return true;};
  // Arm: k = 0 abgelegt … 1 über dem Flügel. Ziel des Korbs in Weltkoordinaten
  const Z=new THREE.Vector3();function stell(q,x=xs){const A=E.arm;let gier=0,hub=.05,aus=.3;if(q>0){const [zf,zl]=[F.le(x)-cw*1.5,s*(x-sw*1.5)],[wx,wz]=R.p(zf,zl);Z.set(wx,y0+F.h(x)+3.0,wz);f.m.updateMatrixWorld();f.m.worldToLocal(Z);Z.x-=DREH[0];Z.y-=DREH[1];Z.z-=DREH[2];const d=Math.hypot(Z.x,Z.z),L=Math.hypot(d,Z.y),g2=Math.atan2(-Z.x,-Z.z),h2=Math.atan2(Z.y,d);
      /* zuerst steil hinauf, dann drehen, dann ausfahren – so kommt der Arm nie an die Flügelspitze */const u=weich(q/.45),v=weich((q-.25)/.6),w=weich((q-.55)/.45),hoch=Math.max(h2,.85);gier=g2*v;hub=.05+(hoch-.05)*u+(h2-hoch)*w;aus=.3+(cl(L-ARM-.6,.3,5)-.3)*w;}
    A.g.rotation.y=gier;A.a1.rotation.x=hub;A.a2.position.z=-aus;A.kb.rotation.x=-hub;}
  E.abbruch=()=>{if(ph===0){ph=9;E.fertig=E.frei=true;return 0;}if(ph>=5)return 4;E.eile=1;if(ph===1){f.T.length=0;f.an=false;ph=5;t=0;hinaus();return 9;}ph=4;t=0;E.k0=k;E.sprueht=false;return 12;};
  const hinaus=()=>{const e=[f.x,f.z],P=[e,...weg.slice(0,3).reverse()];ph=5;FA.fahr(f,[{P,rueck:true,v:E.eile?6:3.8,a:E.eile?1.4:.8}],{warte:.3,dann:()=>{E.frei=true;ph=6;heim(f);}});};
  E.tick=dt=>{if(ph===0||ph>=5)return;t+=dt;
    if(ph===1&&!f.an){ph=2;t=0;}
    else if(ph===2){k=t/3.4;stell(k,xs);if(k>=1){ph=3;t=0;k=1;/* langsam der Vorderkante entlang nach innen */const d=Math.max(.6,(xa-xb)/cw);FA.fahr(f,[{P:[[f.x,f.z],R.p(...wagen(xb))],v:d/11.5,a:.2}],{});}}
    else if(ph===3){const u=cl(t/14,0,1),x=xs-(xs-Math.min(xs-1,Math.max(xb-6.5*cw,F.innen*.5)))*u;E.x=x;stell(1,x);E.teil=u;E.sprueht=u<1;if(E.arm){E.arm.kb.updateWorldMatrix(true,false);E.duese.set(.25*Math.sin(t*1.7),-.75,-2.5).applyMatrix4(E.arm.kb.matrixWorld);const [tx,tz]=R.p(F.le(x)-1.6-1.8*(.5+.5*Math.sin(t*1.1)),s*x);E.ziel.set(tx,y0+F.h(x)+.1,tz);}if(u>=1&&!f.an){ph=4;t=0;E.k0=1;E.fertig=true;}}
    else if(ph===4){k=(E.k0??1)*(1-t/(E.eile?2.2:3));stell(Math.max(0,k),E.x??xs);if(k<=0){E.fertig=true;hinaus();}}};
  E.weg=()=>{if(f)FA.weg(f);f=null;ph=9;E.sprueht=false;};
  return E;}
