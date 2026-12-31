// 17.19 (139): Innenraum des FV-515 hinter den Türen – Boden, Wassertanks mit Bändern, Klappsitze, Rohr, Kisten, Leitern der Spanten. Wird erst beim ersten Öffnen gebaut (js/klapptuer.js).
import * as THREE from 'three';
import {Teile} from './e160.js';
export function feuerRaum(){const g=new THREE.Group(),T=new Teile(),st=(c,r=.7,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide,...x}),bod=st(0x4a4f54,.8,.2),tank=st(0xdadcd6,.45,.1),band=st(0x7d8389,.4,.6),rot=st(0xb3231f,.8),rohr=st(0xe0a81e,.5),gelb=st(0xe6b422,.6),spant=st(0x6f8478,.8,.1),alu=st(0xb9bec3,.35,.7),licht=st(0xf4f2ea,.5,0,{emissive:0xe8e2d0,emissiveIntensity:.7}),wand=st(0x7e8a84,.85);
  const w=z=>z<1.8?1.24:z<3.62?1.24-(z-1.8)/1.82*.21:1.03-(z-3.62)*.135;// halbe lichte Breite, hinten wird der Rumpf schmaler
  T.kiste(2.36,.04,6.9,bod,0,-.40,-.85);{const sh=new THREE.Shape(),L=[2.6,3.2,3.9,4.75];L.forEach((z,i)=>i?sh.lineTo(w(z)-.03,z):sh.moveTo(w(z)-.03,z));L.reverse().forEach(z=>sh.lineTo(-w(z)+.03,z));T.geo(new THREE.ShapeGeometry(sh).rotateX(Math.PI/2),bod,0,-.12,0);T.kiste(2.1,.28,.03,bod,0,-.26,2.6);}// Boden, hinten eine Stufe höher
  T.kiste(2.36,1.9,.05,wand,0,.55,-4.35);T.rund(.72,1.55,.03,.01,st(0x59626a,.6),0,.40,-4.31);T.zyl(.03,.03,.05,alu,.27,.42,-4.28,'z',14);// Trennwand zum Cockpit mit Türe
  T.kiste(1.70,1.35,.05,wand,0,.52,4.76);
  // zwei Tanks in der Mitte, Laufgang dazwischen
  for(const s of [1,-1]){T.rund(.74,1.05,2.1,.10,tank,s*.74,.16,-.60);for(const z of [-1.4,-.6,.2])T.rund(.76,1.07,.05,.02,band,s*.74,.16,z);T.zyl(.13,.13,.05,band,s*.74,.71,-.6,'y',20);T.kiste(.012,.20,.42,rot,s*.36,.35,-.4);/* dahinter liegen die Radschächte */}
  T.stab(new THREE.Vector3(-.45,.80,-1.7),new THREE.Vector3(-.45,.80,2.4),.045,rohr,14);T.stab(new THREE.Vector3(.45,.80,-1.7),new THREE.Vector3(.45,.80,2.4),.045,rohr,14);T.stab(new THREE.Vector3(-.45,.80,.3),new THREE.Vector3(.45,.80,.3),.045,rohr,14);T.geo(new THREE.TorusGeometry(.10,.014,8,22),rot,0,.92,.3,Math.PI/2);
  // Klappsitze rechts gegenüber der vorderen Türe, Netz und Kisten hinten
  for(const z of [-3.85,-3.30,-2.75]){T.rund(.36,.05,.42,.02,rot,.92,.02,z);T.rund(.05,.52,.42,.02,rot,1.08,.32,z);T.rund(.05,.14,.28,.02,rot,1.07,.68,z);for(const q of [-.12,.12])T.kiste(.012,.52,.04,st(0x17191c),1.045,.32,z+q);}
  T.rund(.50,.42,.70,.03,gelb,.60,.11,3.3);T.rund(.45,.34,.42,.03,st(0x3c4a3c),-.05,.07,4.45);T.rund(.36,.55,.30,.05,rot,.62,.18,4.5);for(const x of [.52,.72])T.zyl(.075,.075,.55,st(0xc3221e,.3,.2),x,-.10,-4.15,'y',18);
  for(const s of [1,-1])for(let i=0;i<13;i++){const z=-4.0+i*.70;if(z>4.7)break;if(z>.5&&z<1.8)continue;if(s<0&&(z<-3.1||z>3.6&&z<4.65)||s>0&&z>3.6&&z<4.65)continue;T.kiste(.05,1.25,.045,spant,s*(w(z)-.01),z>2.6?.50:.25,z);}// Spanten
  T.rund(.10,.03,6.4,.01,licht,0,1.33,.2);T.fertig(g,false);return g;}
