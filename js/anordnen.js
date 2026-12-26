// Anzeigen anordnen (16.24, Punkt 70): misst die sichtbaren Felder und rückt zusammen, was sich sonst überlappt – unabhängig von Fenstergrösse und Textlänge.
export function createAnordnen($){
  const A={R:[]},da=e=>{if(!e)return null;const r=e.getBoundingClientRect();if(r.width<4||r.height<4)return null;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<0.05)return null;return r;};
  const setz=(e,k,v)=>{if(e&&e.style[k]!==v)e.style[k]=v;};
  let t=0;A.fps=null;
  A.tick=jetzt=>{if(jetzt-t<0.25)return;t=jetzt;const W=innerWidth,H=innerHeight,hud=$('hud');if(!hud||hud.classList.contains('hidden')){A.R=[];return;}
    const ck3=hud.classList.contains('ck3'),radio=$('radio'),ckl=$('ckl'),ctx=$('ctxBtn'),em=$('emerg'),tst=$('toast');
    // Funkfeld ohne Text gar nicht zeigen
    if(radio)radio.classList.toggle('leer',!radio.textContent.trim());
    const ob=da($('objbox')),tr=ck3?null:da($('tr')),sys=da($('sys')),pfd=da($('pfd')),bar=da($('ckBar'));
    // FPS-Zeile: links neben dem Auftragsfeld umbrechen, bei wenig Platz darunter
    if(A.fps){const p=ob&&ob.left>250;setz(A.fps,'maxWidth',(p?Math.min(W-16,ob.left-20):W-(tr?W-tr.left+8:0)-24)+'px');setz(A.fps,'top',(p||!ob?8:ob.bottom+8)+'px');}
    const fp=A.fps?da(A.fps):null;
    // Funk im Cockpit steht oben links
    if(ck3&&radio){let y=8;if(fp&&A.fps.style.display!=='none')y=fp.bottom+8;const pl=ob?ob.left-22:W;setz(radio,'maxWidth',pl>=230?Math.min(330,pl)+'px':'min(330px,70vw)');setz(radio,'top',(pl>=230||!ob?y:Math.max(y,ob.bottom+8))+'px');}else if(radio){setz(radio,'maxWidth','');setz(radio,'top','');const r=da(radio);setz(radio,'right',r&&sys&&sys.top<r.bottom&&sys.bottom>r.top?(W-sys.left+10)+'px':'');}
    const rr=da(radio);
    // zu wenig Höhe für Minikarte und Anzeigefeld übereinander: Zusatzfelder weglassen
    if(tr&&sys){const e=tr.bottom>sys.top-6;if(e)hud.classList.add('eng');else if(tr.bottom<sys.top-90)hud.classList.remove('eng');}
    // Checkliste unter Minikarte und Zusatzfeldern, über dem Anzeigefeld unten rechts
    if(ckl&&!ckl.classList.contains('hidden')){if(ck3){let o=14;for(const r of [ob,fp])if(r&&r.right>W-275)o=Math.max(o,r.bottom+8);setz(ckl,'top',o+'px');setz(ckl,'maxHeight',Math.max(120,(bar?bar.top-8:H-20)-60-o)+'px');}
      else{const y=tr?tr.bottom+10:14,u=sys&&sys.left<W-20?sys.top-10:H-20;let x=16,o=y,un=u;/* zu wenig Höhe: links neben die Minikarte, unter Auftragsfeld und FPS-Zeile */
        if(u-y<Math.min(ckl.scrollHeight+2,H*0.6)&&tr){x=W-tr.left+10;const li=W-x-250;o=14;for(const r of [ob,fp])if(r&&r.right>li)o=Math.max(o,r.bottom+8);un=H-20;for(const r of [rr,pfd,sys])if(r&&r.right>li&&r.left<W-x)un=Math.min(un,r.top-10);}
        setz(ckl,'right',x+'px');setz(ckl,'top',o+'px');setz(ckl,'maxHeight',Math.max(90,un-o)+'px');}setz(ckl,'overflowY','auto');}
    // Unerwartete Lage: links oben, unter FPS-Zeile bzw. Funk, über dem Fluginstrument
    for(const lg of [$('lage'),$('abf')])if(lg&&lg.className){let y=14;for(const r of [fp,ck3?rr:null])if(r&&r.left<300)y=Math.max(y,r.bottom+10);if(ob&&ob.left<290)y=Math.max(y,ob.bottom+10);if(H<500)for(const r of [da($('jobBtn')),ck3?null:da(ctx)])if(r&&r.left<290&&r.top<H*0.4)y=Math.max(y,r.bottom+8);/* Handy quer: Knöpfe oben links */setz(lg,'top',y+'px');setz(lg,'maxHeight',Math.max(120,(pfd&&pfd.left<300?pfd.top-12:H-20)-y)+'px');}
    // Vorschlagsknopf über dem Funkfeld
    if(ctx&&!ck3&&!ctx.classList.contains('hidden')){const c=ctx.getBoundingClientRect();let b=0;for(const r of [rr,pfd,sys])if(r&&r.left<c.right+8&&r.right>c.left-8&&r.top>H*0.35)b=Math.max(b,H-r.top+10);ctx.style.setProperty('--ctxb',(b||118)+'px');}
    // Copilot (17.2) unter dem Auftragsfeld, Warnungen und Hinweise darunter
    const cop=$('cop');if(cop&&cop.className!=='hidden')setz(cop,'top',Math.round(ob&&ob.right>W/2-215&&ob.left<W/2+215?ob.bottom+8:H<500?8:14)+'px');const cpr=da(cop);
    const yo=Math.max(ob?ob.bottom+10:18,cpr?cpr.bottom+10:0);if(em)setz(em,'top',Math.max(yo,ck3?60:100)+'px');if(tst){let e=em&&em.classList.contains('on')?em.getBoundingClientRect():null;const td=$('tdb');if(td&&td.classList.contains('on')){const r=td.getBoundingClientRect();if(!e||r.bottom>e.bottom)e=r;}/* 16.42: nicht über der Landenote */setz(tst,'top',Math.max(e?e.bottom+10:yo,ck3?70:H<500?56:120)+'px');}
    A.R=[ob,tr,sys,pfd,rr,bar,cpr,da($('lage')),da($('abf')),ck3?null:da(ckl&&!ckl.classList.contains('hidden')?ckl:null)].filter(Boolean);};
  // Zielmarke (rund 100 × 50 px um x,y) aus den Feldern herausschieben
  A.frei=(x,y)=>{for(const r of A.R){const l=r.left-56,ri=r.right+56,o=r.top-44,u=r.bottom+26;if(x>l&&x<ri&&y>o&&y<u){const W=innerWidth,H=innerHeight;const k=[[y-o,x,o],[u-y,x,u],[x-l,l,y],[ri-x,ri,y]].filter(q=>q[1]>30&&q[1]<W-30&&q[2]>30&&q[2]<H-40).sort((a,b)=>a[0]-b[0])[0];if(k){x=k[1];y=k[2];}}}return[x,y];};
  return A;}
