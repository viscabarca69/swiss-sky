// 16.29 (Punkt 57): Autopilot des Helikopters – fliegt zum Einsatzort oder Kartenpunkt, hält Abstand zum Gelände, bremst ab und schwebt darüber. Landen von Hand.
const clamp=(v,a,b)=>v<a?a:v>b?b:v,w=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function heliAP(A,F,ctl,dt,S,yaw,ziel){
  const P=F.P,x=F.pos.x,z=F.pos.z,gnd=S.groundAt(x,z),vh=Math.hypot(F.vel.x,F.vel.z);
  let yT=A.yaw,v=A.v,d=1e9;
  if(ziel){const dx=ziel.x-x,dz=ziel.z-z;d=Math.hypot(dx,dz);if(d>30)yT=Math.atan2(-dx,-dz);v=d<45?0:clamp(d*0.062,2.8,P.Vmax*0.76);}
  if(ziel&&d<60)yT=yaw;const err=w(yT-yaw);if(Math.abs(err)>0.7)v=Math.min(v,Math.max(12,d*0.03));
  // Gelände der nächsten 14 Sekunden: rechtzeitig steigen
  let hi=gnd;for(let i=1;i<=7;i++){const t=i*2,g=S.groundAt(x-Math.sin(yaw)*Math.max(vh,8)*t,z-Math.cos(yaw)*Math.max(vh,8)*t);if(g>hi)hi=g;}
  const nah=ziel&&d<700,hT=nah?Math.max(S.groundAt(ziel.x,ziel.z),d>60?hi:-1e9)+12+Math.min(108,d*0.15)+A.dh:Math.max(hi+120+A.dh,A.h??-1e9);
  const hZ=ziel&&ziel.y!=null&&ziel.y>0?Math.max(ziel.y,hi+25):hT;if(ziel&&ziel.y!=null)v=Math.max(v,14);const e=hZ-F.pos.y;const zu=ziel&&ziel.y==null?-e-d*0.16:0;if(zu>0&&d<4000)v=Math.min(v,Math.max(d<45?0:10,P.Vmax*0.7-zu*0.25));if(e>60)v=Math.min(v,Math.max(18,P.Vmax*0.76-(e-60)*0.35));
  F.vHold=v;if(v===0&&vh<9){F.hpR=120;F.hp=F.hp||F.pos.clone();if(ziel){F.hp.x=ziel.x;F.hp.z=ziel.z;}}else{F.hp=null;F.hpR=0;}ctl.pitch=0;
  ctl.roll=vh>14?clamp(err*1.5,-0.72,0.72):0;ctl.yaw=vh>14?0:clamp(err*1.4,-0.8,0.8);if(Math.abs(ctl.roll)<0.05)ctl.roll=0;
  F.thr+=(0.5+clamp(e*0.035,-0.5,0.5)-F.thr)*Math.min(1,dt*3);ctl.coll=1;
  if(ziel&&d<6&&vh<1.5&&Math.abs(e)<8&&!A.da){A.da=true;return'da';}
  if(ziel&&d>120)A.da=false;return'';}
