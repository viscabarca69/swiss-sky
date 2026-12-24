import {createLeistung} from '/home/claude/swiss-sky/js/leistung.js';
const lauf=(name,{gpu,cpu,laden=0,sek=90,uhr=true})=>{const L={};globalThis.localStorage={getItem:k=>L[k]??null,setItem:(k,v)=>{L[k]=v;},removeItem:k=>{delete L[k];}};globalThis.window={devicePixelRatio:2};globalThis.document={hidden:false};
 const BILD={pr:1.25,setPr(v){this.pr=v;},bloom:{enabled:true}},FERN={k:0.75,b:0.75},h3={wolken:true,skala:0.3,schritte:54,takt:2,neu(){},setzeWolken(v){this.wolken=v;}},env={h3,sun:{shadow:{mapSize:{x:2048,set(a){this.x=a;}}}}},w={uEco:{value:0}};let t=0;
 const P=createLeistung({BILD,FERN,renderer:{shadowMap:{enabled:true}},LOWMEM:false,gpu:'x',prBase:()=>1.25,Q:{},world:()=>w,env:()=>env,save:()=>({settings:{quality:'ultra'}}),state:()=>'fly',toast(){},laedt:()=>t<laden});
 const st=()=>({pr:BILD.pr,bl:BILD.bloom.enabled?1:0,sh:env.sun.shadow.mapSize.x,wo:h3.wolken?h3.skala:0,eco:w.uEco.value,k:FERN.k});let last='',o=[],i=0;
 while(t<sek){const s=st(),g=gpu(s,t),c=cpu(s,t),ms=Math.max(16.7,g+2,c+2);P.bild(ms/1000,uhr&&i++%3===0?g:0,c);t+=ms/1000;const k=P.liste().join(',');if(k!==last){o.push(t.toFixed(0)+'s '+(1000/ms).toFixed(0)+'fps g'+g.toFixed(0)+' c'+c.toFixed(0)+' ['+P.stufe+'] '+P.liste().slice(-1));last=k;}}
 const s=st(),g=gpu(s,t),c=cpu(s,t);console.log('##',name,'→ Ende',(1000/Math.max(16.7,g+2,c+2)).toFixed(0),'fps GPU',g.toFixed(0),'CPU',c.toFixed(0),P.liste().join(', ')||'(volle Grafik)');console.log('  '+o.slice(0,16).join('\n  ')+(o.length>16?'\n  … '+o.length+' Wechsel':''));};
const G=k=>s=>k*(6+s.pr*s.pr*(6+(s.eco?0:3)+(s.wo?3*(s.wo/0.3):0)+(s.bl?1.5:0))+(s.sh>1024?1.5:s.sh>512?0.7:0.4)+s.k*4),C=k=>s=>k*(10+s.k*8);
lauf('Luis: Nachladen 40 s langsam, danach gut',{gpu:(s,t)=>G(0.9)(s)*(t<40?1.8:1),cpu:(s,t)=>C(1)(s)*(t<40?4:1),laden:40});
lauf('nur Prozessor bremst',{gpu:G(0.6),cpu:C(2.6)});
lauf('Grafikkarte sehr schwach',{gpu:G(3),cpu:C(0.8)});
lauf('starker PC',{gpu:G(0.2),cpu:C(0.4)});
lauf('ohne Zeitmesser, mittel',{gpu:G(1.4),cpu:C(1),uhr:false});
lauf('kurz überlastet (30–50 s)',{gpu:(s,t)=>G(0.9)(s)*(t>30&&t<50?2.5:1),cpu:C(1),sek:150});
