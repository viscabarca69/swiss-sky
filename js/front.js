// Das Wetter ändert sich im Flug (17.2, Punkt 89): eine Kaltfront zieht durch. Quellwolken wachsen, ferne Regenvorhänge, die Böenwalze springt mit dem Wind um, Regen und Blitze, danach reisst es auf –
// Regenbogen gegenüber der Sonne, nasse Pisten. Zeiten in Sekunden seit dem Start des Flugs.
export const PHASEN=[// t, Wetter für env, Regen, Wind (Zuschlag, Böen, Turbulenz, Drehung), Meldung
  {t:0,wx:'fair',re:0,w:[0,0,0,0]},
  {t:150,wx:'schauer',re:0,w:[2,2,.15,-10],txt:'Im Westen wachsen Türme – eine Kaltfront kommt'},
  {t:330,wx:'cloudy',re:0,w:[5,5,.35,20],txt:'Die Front ist da: Der Wind dreht und wird böig'},
  {t:375,wx:'cloudy',re:.35,w:[9,10,.75,75],txt:'Böenwalze – Tempo im Auge behalten'},
  {t:430,wx:'storm',re:1,w:[7,8,.7,85],txt:'Regen und Gewitter'},
  {t:640,wx:'rain',re:.8,w:[5,4,.4,80],txt:'Das Gewitter zieht ab'},
  {t:760,wx:'schauer',re:.25,w:[4,3,.25,75],txt:'Es reisst auf',bogen:1},
  {t:840,wx:'schauer',re:0,w:[3,2,.15,70],bogen:1},
  {t:1080,wx:'fair',re:0,w:[2,1,.08,65],txt:'Klare Luft hinter der Front'}];
export function createFront({env,wx,setRain,toast,G,basis}){const F={i:0,nass:0,bogen:0,basis};
  F.tick=dt=>{const t=G.t,P=PHASEN;while(F.i<P.length-1&&t>=P[F.i+1].t){F.i++;const p=P[F.i],b=F.basis,w=p.w;env.setTime(G.hour,p.wx,true);wx.set({dir:(b.dir+w[3]+360)%360,spd:b.spd+w[0],gust:b.gust+w[1],turb:Math.min(.95,b.turb+w[2])},p.re,G.season==='winter');G.windDir=(b.dir+w[3]+360)%360;setRain(p.re);G.wxName=p.wx==='schauer'?'fair':p.wx;if(p.txt)toast(p.txt,4200);}
    const p=P[F.i];if(p.re>0)F.nass=420;else F.nass=Math.max(0,F.nass-dt);G.liveWet=F.nass>0;F.bogen+=((p.bogen?1:0)-F.bogen)*Math.min(1,dt*.12);};
  return F;}
