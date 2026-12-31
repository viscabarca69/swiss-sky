// Sanfter Start am Handy (16.37, Punkt 71): Die 3D-Welt wird hinter dem Menü nicht gezeichnet. Ohne diesen Umweg gingen beim Tippen auf «Abflug» rund 60 Grafikprogramme, 70 Texturen und
// mehrere hundert Netze in einem einzigen Bild an die Grafik – auf dem iPhone beendete iOS dabei die Seite. Hier kommt je Bild nur eines dran, mit Anzeige des Fortschritts. Der Flug steht so lange still.
// stelle() merkt jeden Schritt: Bricht es trotzdem ab, zeigt der Startbildschirm, wobei.
export function createAnlauf({renderer,scene,BILD,stelle}){
  const A={an:false};let el=null,gen=null,ende=null,vorher=[];
  const zeig=(p,t)=>{if(el){el.querySelector('i').style.width=Math.round(p*100)+'%';el.querySelector('span').textContent=t;}};
  const texturen=o=>{const S=new Set(),T=t=>{if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.isDepthTexture&&!t.isFramebufferTexture&&t.version>0)S.add(t);};
    o.traverse(m=>{for(const q of [].concat(m.material||[])){for(const k in q)T(q[k]);if(q.uniforms)for(const k in q.uniforms){const v=q.uniforms[k]&&q.uniforms[k].value;if(Array.isArray(v))v.forEach(T);else T(v);}}});return S;};
  function*schritte(){/* 17.29: schwere Vorarbeiten (Wald, Häuser, Abfertigung) einzeln und mit Atempausen, damit der Browser dazwischen aufräumen kann – alles in einem Zug brauchte kurz 750 MB mehr, und iOS beendete die Seite */for(const [n,f] of vorher){for(let i=0;i<8;i++)yield;stelle('Start – '+n);zeig(.03,n+' …');yield;try{f();}catch(e){console.warn('Anlauf',n,e);}}if(vorher.length)for(let i=0;i<8;i++)yield;vorher=[];const K=scene.children.filter(o=>o.visible&&!o.isLight&&!o.isCamera),sichtbar=new Map(K.map(o=>[o,o.visible]));A.zeigAlle=()=>{for(const [o,v] of sichtbar)if(v)o.visible=true;};
    // 1. Programme: ein Teil der Szene nach dem anderen, bis die Grafik fertig übersetzt hat
    const M=new Set();let i=0;for(const o of K){i++;let neu=false;o.traverse(m=>{for(const q of [].concat(m.material||[]))if(q&&!M.has(q)){M.add(q);neu=true;}});if(!neu)continue;
      const n0=renderer.info.programs?renderer.info.programs.length:0;let L=null;try{L=BILD.vor(o);}catch(e){console.warn('Anlauf',e);}const n1=renderer.info.programs?renderer.info.programs.length:0;if(n1===n0)continue;
      stelle(`Start – Grafikprogramm ${n1} (Teil ${i} von ${K.length}${o.name?', '+o.name:''})`);zeig(.05+.35*i/K.length,'Grafik wird vorbereitet');let fertig=false;BILD.bereit(L,15000).then(()=>{fertig=true;});while(!fertig)yield;yield;}
    // 2. Texturen einzeln hochladen
    const T=[...texturen(scene)];i=0;for(const t of T){i++;const b=t.image||{};if(!b.width||b.width<2)continue;if(b.width*b.height>200000||i%8===0)stelle(`Start – Textur ${i} von ${T.length} (${b.width} × ${b.height})`);zeig(.4+.25*i/T.length,'Bilder werden geladen');try{renderer.initTexture(t);}catch(e){console.warn('Anlauf',e);}yield;if(b.width*b.height>900000)yield;}
    // 3. Netze: die Szene Stück für Stück einblenden und zeichnen
    for(const o of K)o.visible=false;const n=Math.max(1,Math.ceil(K.length/60));for(let a=0;a<K.length;a+=n){for(let k=a;k<Math.min(K.length,a+n);k++)K[k].visible=sichtbar.get(K[k]);stelle(`Start – Netze ${Math.min(K.length,a+n)} von ${K.length}`);zeig(.65+.33*a/K.length,'Landschaft wird aufgebaut');A.zeichne=true;yield;}
    A.zeigAlle();stelle('Start – erstes ganzes Bild');zeig(1,'Los geht’s');A.zeichne=true;yield;yield;}
  A.start=(titel,fertig,vor=[])=>{A.stop();vorher=vor;el=document.createElement('div');el.id='anl';el.innerHTML=`<b></b><div><i></i></div><span>Flug wird vorbereitet</span>`;el.querySelector('b').textContent=titel;document.body.append(el);A.an=true;ende=fertig;gen=null;A.t=0;};
  A.stop=()=>{if(A.zeigAlle){A.zeigAlle();A.zeigAlle=null;}if(el){el.remove();el=null;}A.an=false;gen=null;};
  // je Bild ein Schritt; true = jetzt zeichnen
  A.bild=()=>{A.zeichne=false;if(++A.t<4)return false;/* die Anzeige zuerst sehen lassen */if(!gen)gen=schritte();let r;try{r=gen.next();}catch(e){console.warn('Anlauf',e);r={done:true};}if(r.done){const f=ende;A.stop();if(f)f();return true;}return A.zeichne;};
  return A;
}
