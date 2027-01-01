// Laufzeit für die FlightGear-Cockpits (16.0): Eigenschaftsbaum, Nasal-Grundfunktionen, Emesary, Canvas-Anzeigen (SVG-Zeichenlisten) und JSBSim-Filter.
// Die Programme selbst (js/ck/*.js) sind mit tools/nasal2js.py und tools/jsb2js.py aus den GPL-Projekten übersetzt.
const D2R=Math.PI/180,R2D=180/Math.PI;
const norm=p=>String(p).replace(/\[0\]/g,'').replace(/^\/+|\/+$/g,'').replace(/\/{2,}/g,'/');
const tnum=v=>{if(typeof v==='number')return v;if(v===true)return 1;if(!v)return 0;const f=parseFloat(v);return isNaN(f)?0:f;};

// ---------- Eigenschaftsbaum ----------
export function createProps(){
  const M=new Map(),LN=new Set();
  class Node{
    constructor(p){this.p=p;this.v=undefined;this.L=null;}
    getPath(){return '/'+this.p;}
    getName(){return this.p.split('/').pop().replace(/\[\d+\]$/,'');}
    getIndex(){const m=/\[(\d+)\]$/.exec(this.p);return m?+m[1]:0;}
    getParent(){const i=this.p.lastIndexOf('/');return node(i<0?'':this.p.slice(0,i),1);}
    getValue(q){if(q!==undefined){const n=node(this.p+'/'+q,0);return n?n.getValue():null;}const v=this.v;return v===undefined?null:v===true?1:v===false?0:v;}
    getBoolValue(){const v=this.v;return v===true||(typeof v==='number'&&v!==0)||(typeof v==='string'&&v!==''&&v!=='0'&&v!=='false')?1:0;}
    getIntValue(){return Math.trunc(tnum(this.v));}
    getDoubleValue(){return tnum(this.v);}
    set(v){if(v===undefined||v===null)return false;if(this.ty===1&&typeof v==='number')v=Math.trunc(v);const o=this.v;this.v=v;if(this.L){this.l0=v;for(const l of this.L.slice())if(l.rt!==0||o!==v){const f=l.f;f(this,null,0,0);}}return true;}
    setValue(a,b){if(b!==undefined&&typeof a==='string')return node(this.p+'/'+a,1).set(b);if(a&&typeof a==='object'&&!Array.isArray(a))return this.setValues(a);return this.set(a);}
    setBoolValue(a,b){return b!==undefined?node(this.p+'/'+a,1).set(!!tnum(b)):this.set(typeof a==='string'?a!=='0'&&a!==''&&a!=='false':!!a);}
    setIntValue(a,b){return b!==undefined?node(this.p+'/'+a,1).set(Math.trunc(tnum(b))):this.set(Math.trunc(tnum(a)));}
    setDoubleValue(a,b){return b!==undefined?node(this.p+'/'+a,1).set(tnum(b)):this.set(tnum(a));}
    toggleBoolValue(){this.set(!this.getBoolValue());}
    getNode(q,c){const s=String(q);return node(s[0]==='/'?s:this.p?this.p+'/'+s:s,c);}
    initNode(q,v,t,f){if(typeof q!=='string'){[v,t,f]=[q,v,t];q=null;}const n=q?this.getNode(q,1):this;if(t==='INT')n.ty=1;if(f||n.v===undefined)n.v=t==='BOOL'?!!tnum(v):t==='INT'?Math.trunc(tnum(v)):t==='DOUBLE'?tnum(v):v??undefined;return n;}
    getChild(q,i,c){return node(this.p+'/'+q+(i?'['+i+']':''),c);}
    addChild(q){let i=0;while(M.has(norm(this.p+'/'+q+(i?'['+i+']':''))))i++;return node(this.p+'/'+q+(i?'['+i+']':''),1);}
    addChildren(){return[];}
    getChildren(q){const r=[],pre=this.p?this.p+'/':'';for(const [k,n] of M){if(!k.startsWith(pre)||k===this.p)continue;const s=k.slice(pre.length);if(s.includes('/'))continue;if(!q||s.replace(/\[\d+\]$/,'')===q)r.push(n);}return r;}
    remove(){for(const k of [...M.keys()])if(k===this.p||k.startsWith(this.p+'/'))M.delete(k);}
    removeChildren(){for(const k of [...M.keys()])if(k.startsWith(this.p+'/'))M.delete(k);return[];}
    removeAllChildren(){this.removeChildren();}removeChild(q,i){const n=this.getChild(q,i,0);if(n)n.remove();}
    getValues(){const c=this.getChildren();if(!c.length)return this.getValue();const o={};for(const n of c)o[n.getName()]=n.getValues();return o;}
    setValues(o){for(const k in o)if(o[k]&&typeof o[k]==='object')node(this.p+'/'+k,1).setValues(o[k]);else node(this.p+'/'+k,1).set(o[k]);}
    increment(d){this.set(tnum(this.v)+(d??1));}decrement(d){this.set(tnum(this.v)-(d??1));}adjustValue(d){this.set(tnum(this.v)+d);}
    getType(){const v=this.v;return v===undefined?'NONE':typeof v==='boolean'?'BOOL':typeof v==='string'?'STRING':'DOUBLE';}
    equals(n){return n===this;}getAttribute(){return 0;}setAttribute(){}alias(){return 1;}unalias(){}clearValue(){this.v=undefined;}resetValue(){this.v=undefined;}
  }
  function node(p,c){p=norm(p);let n=M.get(p);if(!n&&c)M.set(p,n=new Node(p));return n||null;}
  // Schreiben die Regler (JSBSim) direkt nach n.v, merkt es poll() und ruft die Zuhörer
  const poll=()=>{for(const n of LN)if(n.v!==n.l0){n.l0=n.v;for(const l of n.L.slice()){const f=l.f;f(n,null,0,0);}}};
  const listen=(p,f,init,rt)=>{const n=typeof p==='object'?p:node(p,1);const l={f,rt:rt??1,n};(n.L||(n.L=[])).push(l);LN.add(n);n.l0=n.v;if(init)f(n,null,0,0);return l;};
  const unlisten=l=>{if(l&&l.n&&l.n.L){l.n.L=l.n.L.filter(x=>x!==l);if(!l.n.L.length){l.n.L=null;LN.delete(l.n);}}};
  return{M,node:(p,c=1)=>node(p,c),Node,poll,listen,unlisten,get:p=>{const n=M.get(norm(p));return n?n.v:undefined;},set:(p,v)=>node(p,1).set(v)};
}

// ---------- Canvas: Elementbaum aus der SVG-Liste ----------
const I6=[1,0,0,1,0,0];
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const hx=v=>{const n=Math.max(0,Math.min(255,Math.round(v*255)));return(n<16?'0':'')+n.toString(16);};
const rgb=(r,g,b,a)=>{if(Array.isArray(r))[r,g,b,a]=r;if(typeof r==='string')return r;return'#'+hx(r)+hx(g)+hx(b)+(a!==undefined&&a<1?hx(a):'');};
const vec=a=>Array.isArray(a[0])?a[0]:a;
class Trans{constructor(){this.m=I6;}
  setTranslation(...a){const[x,y]=vec(a);this.m=[this.m[0],this.m[1],this.m[2],this.m[3],+x||0,+y||0];return this;}
  setRotation(r,...a){const c=Math.cos(r),s=Math.sin(r),[x,y]=a.length?vec(a):[0,0];this.m=[c,s,-s,c,-x*c+y*s+x,-x*s-y*c+y];return this;}
  setScale(...a){const[x,y]=vec(a);this.m=[+x,0,0,+(y??x),this.m[4],this.m[5]];return this;}}
export class El{
  constructor(d,par){this.d=d;this.par=par;this.id=d.i;this.t=d.t||null;this.vis=!d.h;this.T=null;this.X=null;this.rot=0;this.rc=null;this.clip=null;this.cf=0;this.kids=null;this._p={};
    if(d.k)this.kids=d.k.map(k=>new El(k,this));if(d.d)this.path=typeof Path2D!=='undefined'?new Path2D(d.d):null;this.fill=d.f||null;this.stroke=d.c||null;this.sw=d.w||0;this.str=d.s;this.size=d.z;this.al=d.a||'s';}
  up(){let q=this;while(q&&!q.root)q=q.par;if(q)q.dirty=true;return this;}
  /* 17.34 (207): Verzeichnis je Gruppe statt jedes Mal den ganzen Baum zu durchsuchen – beim Start der Bordsysteme der L-320neo stand das Spiel dafür 0,15 s */
  find(id){if(this.id===id)return this;if(!this.kids)return null;if(!this._ix){const M=this._ix=new Map(),geh=e=>{for(const k of e.kids){if(!M.has(k.id))M.set(k.id,k);if(k.kids)geh(k);}};geh(this);}return this._ix.get(id)||null;}
  neuK(){let q=this;while(q){q._ix=null;q=q.par;}}
  getElementById(id){return this.find(id);}
  show(){return this.setVisible(1);}hide(){return this.setVisible(0);}
  setVisible(v){v=!!v&&v!=='0';if(v!==this.vis){this.vis=v;this.up();}return this;}
  getVisible(){return this.vis?1:0;}isVisible(){return this.getVisible();}toggleVisibility(){return this.setVisible(!this.vis);}
  setText(s){s=s===null||s===undefined?'':String(s);if(s!==this.str){this.str=s;this.up();}return this;}
  getText(){return this.str??'';}appendText(s){return this.setText((this.str??'')+s);}
  updateText(s){return this.setText(s);}enableUpdate(){return this;}enableFast(){return this;}
  setColor(...a){const c=rgb(...a);if(this.kids&&!this.d.d)for(const k of this.kids)k.setColor(c);else if(this.str!==undefined){if(c!==this.fill){this.fill=c;this.up();}}else if(c!==this.stroke){this.stroke=c;this.up();}return this;}
  setColorFill(...a){const c=rgb(...a);if(this.kids&&!this.d.d)for(const k of this.kids)k.setColorFill(c);else if(c!==this.fill){this.fill=c;this.up();}return this;}
  getColor(){return this.str!==undefined?this.fill:this.stroke;}getColorFill(){return this.fill;}
  setTranslation(...a){const[x,y]=vec(a),t=this.T||(this.T=[0,0,1,1]);if(t[0]!==x||t[1]!==y){t[0]=+x||0;t[1]=+y||0;this.up();}return this;}
  getTranslation(){return this.T?[this.T[0],this.T[1]]:[0,0];}
  setScale(...a){const[x,y]=vec(a),t=this.T||(this.T=[0,0,1,1]);t[2]=+x;t[3]=+(y??x);return this.up();}
  setRotation(r,...a){r=+r||0;if(a.length){const[x,y]=vec(a);this.rc=[x,y];}if(r!==this.rot){this.rot=r;this.up();}return this;}
  getRotation(){return this.rot;}
  createTransform(m){const t=new Trans();if(m)t.m=m;(this.X||(this.X=[])).push(t);const s=this,o={};for(const k of ['setTranslation','setRotation','setScale'])o[k]=(...a)=>{t[k](...a);s.up();return o;};return o;}
  // Rahmen des Elements in eigenen Koordinaten
  bbox(){if(this.d.b)return this.d.b;if(this.str!==undefined){const w=this.str.length*this.size*0.6,x=this.d.x[0]-(this.al==='m'?w/2:this.al==='e'?w:0);return[x,this.d.x[1]-this.size*0.72,x+w,this.d.x[1]];}
    let r=null;if(this.kids)for(const k of this.kids){const b=k.tbox();if(b)r=r?[Math.min(r[0],b[0]),Math.min(r[1],b[1]),Math.max(r[2],b[2]),Math.max(r[3],b[3])]:b.slice();}return r;}
  tbox(){const b=this.bbox();if(!b)return null;const m=this.t||I6;let r=null;for(const[x,y]of[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){const X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5];r=r?[Math.min(r[0],X),Math.min(r[1],Y),Math.max(r[2],X),Math.max(r[3],Y)]:[X,Y,X,Y];}return r;}
  getTransformedBounds(){return this.tbox()||[0,0,0,0];}getBoundingBox(){return this.bbox()||[0,0,0,0];}getTightBoundingBox(){return this.getBoundingBox();}
  getSize(){const b=this.getTransformedBounds();return[b[2]-b[0],b[3]-b[1]];}
  getCenter(){if(this.rc)return this.rc;const b=this.tbox()||[0,0,0,0];return[(b[0]+b[2])/2+(this.d.cx||0),(b[1]+b[3])/2+(this.d.cy||0)];}
  setCenter(...a){this.rc=vec(a).slice();return this;}updateCenter(){return this;}
  set(k,v){if(k==='clip'){const m=/rect\(([^)]*)\)/.exec(v);this.clip=m?m[1].split(/[\s,]+/).filter(Boolean).map(Number):null;this.up();}else if(k==='clip-frame')this.cf=v;else if(k==='fill')this.setColorFill(v);else if(k==='stroke')this.setColor(v);else if(k==='visible')this.setVisible(v);else this._p[k]=v;return this;}
  get(k){return this._p[k]??null;}setDouble(k,v){return this.set(k,v);}setInt(k,v){return this.set(k,v);}setBool(k,v){return this.set(k,v);}
  setFont(f){if(f!==this.font){this.font=f;this.up();}return this;}setFontSize(s,a){if(s!==this.size||a!==this.asp){this.size=s;this.asp=a;this.up();}return this;}
  setAlignment(a){const h=String(a).split('-')[0],v=String(a).split('-')[1];this.al=h==='center'?'m':h==='right'?'e':'s';this.va=v;return this.up();}
  setStrokeLineWidth(w){if(this.kids&&!this.d.d)for(const k of this.kids)k.setStrokeLineWidth(w);else if(w!==this.sw){this.sw=w;this.up();}return this;}
  setStrokeDashArray(a){this.d={...this.d,da:a};return this.up();}setStrokeLineCap(c){this.d={...this.d,lc:c};return this;}setStrokeLineJoin(c){this.d={...this.d,lj:c};return this;}
  setMaxWidth(){return this;}setLineHeight(){return this;}setPadding(){return this;}setDrawMode(){return this;}setColorBackground(){return this;}setBackgroundColor(){return this;}setFillRule(){return this;}setSourceRect(){return this;}addEventListener(){return this;}
  update(){return this;}del(){if(this.par&&this.par.kids){this.par.kids=this.par.kids.filter(k=>k!==this);this.par.neuK();}this.up();}
  createChild(t,id){const d=t==='group'?{i:id,k:[]}:t==='text'?{i:id,s:'',x:[0,0],z:20,f:'#fff'}:t==='image'?{i:id,img:1}:{i:id,d:'M0 0',b:[0,0,0,0]};const e=new El(d,this);if(t==='path'){e.dd='';e.pt=[];}(this.kids||(this.kids=[])).push(e);this.neuK();this.up();return e;}
  createGroup(id){return this.createChild('group',id);}removeAllChildren(){this.kids=[];this.neuK();return this.up();}getChildren(){return this.kids||[];}
  // Pfade von Hand
  _a(s,...P){this.dd=(this.dd||'')+s;for(const p of P)this.pt.push(p);this.path=typeof Path2D!=='undefined'?new Path2D(this.dd):null;let b=null;for(const[x,y]of this.pt)b=b?[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]:[x,y,x,y];this.d={...this.d,b:b||[0,0,0,0]};return this.up();}
  _l(){return this.pt[this.pt.length-1]||[0,0];}
  reset(){this.dd='';this.pt=[];this.path=null;return this.up();}
  moveTo(...a){const[x,y]=vec(a);return this._a(`M${x} ${y}`,[x,y]);}lineTo(...a){const[x,y]=vec(a);return this._a(`L${x} ${y}`,[x,y]);}
  move(...a){const[x,y]=vec(a),l=this._l();return this.moveTo(l[0]+x,l[1]+y);}line(...a){const[x,y]=vec(a),l=this._l();return this.lineTo(l[0]+x,l[1]+y);}
  horiz(x){const l=this._l();return this.lineTo(l[0]+x,l[1]);}vert(y){const l=this._l();return this.lineTo(l[0],l[1]+y);}horizTo(x){return this.lineTo(x,this._l()[1]);}vertTo(y){return this.lineTo(this._l()[0],y);}
  close(){return this._a('Z');}rect(x,y,w,h){return this._a(`M${x} ${y}h${w}v${h}h${-w}Z`,[x,y],[x+w,y+h]);}square(x,y,s){return this.rect(x-s,y-s,2*s,2*s);}
  circle(r,x=0,y=0){return this._a(`M${x-r} ${y}a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 ${-2*r} 0Z`,[x-r,y-r],[x+r,y+r]);}ellipse(r,q,x=0,y=0){return this._a(`M${x-r} ${y}a${r} ${q} 0 1 1 ${2*r} 0a${r} ${q} 0 1 1 ${-2*r} 0Z`,[x-r,y-q],[x+r,y+q]);}
  arcSmallCW(r,q,a,x,y){const l=this._l();return this._a(`a${r} ${q} ${a} 0 1 ${x} ${y}`,[l[0]+x,l[1]+y]);}arcSmallCCW(r,q,a,x,y){const l=this._l();return this._a(`a${r} ${q} ${a} 0 0 ${x} ${y}`,[l[0]+x,l[1]+y]);}
  arcLargeCW(r,q,a,x,y){const l=this._l();return this._a(`a${r} ${q} ${a} 1 1 ${x} ${y}`,[l[0]+x,l[1]+y]);}arcLargeCCW(r,q,a,x,y){const l=this._l();return this._a(`a${r} ${q} ${a} 1 0 ${x} ${y}`,[l[0]+x,l[1]+y]);}
  setData(){return this;}
  draw(c,F){if(!this.vis)return;const d=this.d,sv=this.T||this.X||this.rot||this.clip||this.t;
    if(sv)c.save();
    if(this.clip&&this.clip.length>3){const[t,r,b,l]=this.clip;c.beginPath();c.rect(l,t,r-l,b-t);c.clip();}
    if(this.T){const t=this.T;c.transform(t[2],0,0,t[3],t[0],t[1]);}
    if(this.X)for(let i=this.X.length-1;i>=0;i--)c.transform(...this.X[i].m);
    if(this.rot){const[x,y]=this.getCenter();c.translate(x,y);c.rotate(this.rot);c.translate(-x,-y);}
    if(this.t)c.transform(...this.t);
    if(this.kids)for(const k of this.kids)k.draw(c,F);
    else if(this.str!==undefined){if(this.str!==''&&this.fill){c.fillStyle=this.fill;const f=F(this.font,this.size);if(c.font!==f)c.font=f;c.textAlign=this.al==='m'?'center':this.al==='e'?'right':'left';c.textBaseline=this.va==='center'?'middle':this.va==='top'?'top':'alphabetic';
        const x=d.x[0],y=d.x[1],a=this.asp&&this.asp!==1?this.asp:0;if(a){c.save();c.translate(x,y);c.scale(a,1);c.fillText(this.str,0,0);c.restore();}else if(this.str.includes('\n'))this.str.split('\n').forEach((s,i)=>c.fillText(s,x,y+i*(d.lh||this.size*1.2)));else c.fillText(this.str,x,y);}}
    else if(this.path){if(this.fill){c.fillStyle=this.fill;c.fill(this.path);}if(this.stroke&&this.sw!==0){c.strokeStyle=this.stroke;c.lineWidth=this.sw||1;c.lineCap=d.lc||'butt';c.lineJoin=d.lj||'miter';if(d.da){c.setLineDash(d.da);c.stroke(this.path);c.setLineDash([]);}else c.stroke(this.path);}}
    if(sv)c.restore();}
}

// ---------- Nasal ----------
// Platzhalter für FlightGear-Teile, die es im Spiel nicht braucht (Lackierung, Dialoge …): schluckt jeden Aufruf
export const NIX=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:NIX,apply:()=>NIX,construct:()=>NIX,set:()=>true,has:()=>true});
const mitNix=o=>new Proxy(o,{get:(t,k)=>k in t||typeof k==='symbol'?t[k]:NIX});
export function sprintf(f,...a){let i=0;return String(f).replace(/%([-+ 0#]*)(\d+)?(?:\.(\d+))?([sdifgeEGxXcu%])/g,(m,fl,w,p,t)=>{if(t==='%')return'%';let v=a[i++],s;
  if(t==='s')s=v===null||v===undefined?'nil':String(v);else if(t==='c')s=String.fromCharCode(v);else if(t==='x')s=Math.trunc(tnum(v)).toString(16);else if(t==='X')s=Math.trunc(tnum(v)).toString(16).toUpperCase();
  else{v=tnum(v);if('diu'.includes(t)){s=String(Math.abs(Math.trunc(v)));if(p)s=s.padStart(+p,'0');}else if(t==='f')s=Math.abs(v).toFixed(p===undefined?6:+p);else if(t==='g'||t==='G')s=String(+Math.abs(v).toPrecision(p===undefined?6:Math.max(1,+p)));else s=Math.abs(v).toExponential(p===undefined?6:+p);
    const neg=t==='d'||t==='i'||t==='u'?Math.trunc(v)<0:v<0&&+s!==0||v<0&&t!=='f'||v<0&&+s===0&&false;const sg=neg?'-':fl.includes('+')?'+':fl.includes(' ')?' ':'';if(fl.includes('0')&&!fl.includes('-')&&w)s=s.padStart(+w-sg.length,'0');s=sg+s;}
  if(w)s=fl.includes('-')?s.padEnd(+w):s.padStart(+w);return s;});}
export function createRT(P,opt={}){
  const T={t:0,q:[]};// Zeitgeber
  const settimer=(f,d)=>{T.q.push({t:T.t+Math.max(0,+d||0),f});};
  const maketimer=(d,a,b)=>{const f=b?b.bind(a):a,tm={d,on:0,one:0,singleShot:0,isRunning:0,simulatedTime:0,start(){tm.on++;tm.isRunning=1;const me=tm.on,go=()=>{if(tm.on!==me||!tm.isRunning)return;if(tm.singleShot)tm.isRunning=0;f();if(tm.isRunning&&tm.on===me)settimer(go,tm.d);};settimer(go,tm.d);},stop(){tm.on++;tm.isRunning=0;},restart(x){tm.d=x;tm.start();},_restart(){tm.start();}};return tm;};
  const tick=dt=>{T.t+=dt;if(!T.q.length)return;const due=T.q.filter(e=>e.t<=T.t);if(!due.length)return;T.q=T.q.filter(e=>e.t>T.t);due.sort((a,b)=>a.t-b.t);for(const e of due)try{const f=e.f;f();}catch(x){warn('Zeitgeber',x);}};
  const seen=new Set(),warn=(w,x)=>{const k=w+(x&&x.message);if(seen.has(k)||seen.size>60)return;seen.add(k);console.warn('Cockpit',w,x&&x.message,opt.dbg?x&&x.stack:'');};
  const chain=ps=>ps.length<2?ps[0]:new Proxy({},{get(t,k){for(const p of ps)if(p&&k in p)return p[k];return undefined;},has(t,k){return ps.some(p=>p&&k in p);}});
  const RT={par:{},nm:(c,o)=>(RT.par[c]||Object.keys(o)).map(k=>o[k]),obj(o){if(o.parents){const ps=o.parents;delete o.parents;Object.setPrototypeOf(o,chain(ps.filter(Boolean))||null);Object.defineProperty(o,'parents',{value:ps,writable:true,enumerable:false});}return o;},
    it:l=>l?(typeof l==='string'?l.split(''):Array.isArray(l)?l.slice():Object.values(l)):[],ix:l=>Array.from({length:l?l.length:0},(q,i)=>i),
    expose(ns,o){for(const k in o)Object.defineProperty(ns,k,{get:o[k][0],set:o[k][1],enumerable:true,configurable:true});}};
  const getprop=(...a)=>{const n=P.node(a.map((x,i)=>typeof x==='number'?'['+x+']':(i&&typeof a[i-1]!=='number'?'/':i?'/':'')+x).join(''),0);return n?n.getValue():null;};
  const setprop=(...a)=>{const v=a.pop();return P.node(a.map((x,i)=>typeof x==='number'?'['+x+']':(i?'/':'')+x).join(''),1).set(v);};
  const IP=new Map();const interpolate=(p,...a)=>{const n=typeof p==='object'?p:P.node(p,1);IP.delete(n);if(!a.length)return;const s=Array.isArray(a[0])?a[0].flatMap((v,i)=>[v,a[1][i]]):a;IP.set(n,{s,t0:T.t,v0:tnum(n.v)});};
  const ipTick=()=>{for(const[n,e]of IP){let t=T.t-e.t0,v=e.v0,done=true;for(let i=0;i+1<e.s.length;i+=2){const d=e.s[i+1];if(t<d){v+=(e.s[i]-v)*(t/d);done=false;break;}v=e.s[i];t-=d;}n.set(v);if(done)IP.delete(n);}};
  class UM{constructor(k,d,f,l,p){this.k=k;this.d=d;this.f=f;this.l=l;this.p=p?(l?k.map(x=>P.node(x,1)):P.node(k,1)):null;this.o=l?{}:undefined;}
    update(v){if(this.p){v={};if(this.l)this.p.forEach((n,i)=>{v[this.k[i]]=n.getValue();});else v[this.k]=this.p.getValue();}if(!v)return;try{if(this.l){let c=false;for(const k of this.k){const n=v[k],o=this.o[k];if(o===undefined||n!==o&&(typeof n!=='number'||typeof o!=='number'||Math.abs(n-o)>this.d)){this.o[k]=n===undefined?null:n;c=true;}}if(c)this.f(v);}
      else{const n=v[this.k];if(n===null||n===undefined)return;const o=this.o;if(o===undefined||n!==o&&(typeof n!=='number'||typeof o!=='number'||Math.abs(n-o)>this.d)){this.o=n;this.f(n);}}}catch(e){warn('Anzeige '+this.k,e);}}}
  const root=P.node('',1);
  const props={globals:{getNode:(p,c)=>P.node(p,c?1:opt.lazy===false?0:1),initNode:(p,v,t,f)=>P.node(p,1).initNode(v,t,f),getValue:p=>getprop(p)},root,Node:{new:v=>{const n=P.node('_tmp/'+Math.random().toString(36).slice(2),1);if(v)n.setValues(v);return n;}},
    UpdateManager:{FromHashValue:(k,d,f)=>new UM(k,d,typeof f==='function'?f:d),FromHashList:(k,d,f)=>new UM(k,d,f,1),FromPropertyHashList:(k,d,f)=>new UM(k,d,f,1,1),FromProperty:(p,d,f)=>new UM(p,d,f,0,1)},
    getNode:(p,c)=>P.node(p,c??1),copy(a,b){b.setValues(a.getValues());},setAll(b,ch,v){for(const n of P.node(b.replace(/\/[^/]+$/,''),1).getChildren(b.split('/').pop()))n.getNode(ch,1).set(v);},wrap:x=>x,runBinding:()=>{}};
  const rnd=(v,p)=>{if(!p)return Math.floor(tnum(v)+0.5);return Math.floor(tnum(v)/p+0.5)*p;};
  const math={pi:Math.PI,e:Math.E,abs:x=>Math.abs(tnum(x)),sin:Math.sin,cos:Math.cos,tan:Math.tan,atan2:Math.atan2,atan:Math.atan,asin:x=>Math.asin(Math.max(-1,Math.min(1,x))),acos:x=>Math.acos(Math.max(-1,Math.min(1,x))),sqrt:Math.sqrt,exp:Math.exp,ln:Math.log,log10:Math.log10,pow:Math.pow,
    floor:(x,p)=>p?Math.floor(x/p)*p:Math.floor(tnum(x)),ceil:(x,p)=>p?Math.ceil(x/p)*p:Math.ceil(tnum(x)),trunc:x=>Math.trunc(tnum(x)),round:rnd,mod:(a,b)=>{const r=a%b;return r<0?r+Math.abs(b):r;},fmod:(a,b)=>a%b,min:(...a)=>Math.min(...vec(a).map(tnum)),max:(...a)=>Math.max(...vec(a).map(tnum)),clamp:(x,a,b)=>x<a?a:x>b?b:x,sgn:x=>x<0?-1:x>0?1:0,avg:(...a)=>a.reduce((s,x)=>s+x,0)/a.length,periodic:(a,b,x)=>{const r=b-a;return x-r*Math.floor((x-a)/r);}};
  const typ=v=>v===null||v===undefined?'nil':typeof v==='function'?'func':Array.isArray(v)?'vector':typeof v==='object'?'hash':'scalar';
  const num=v=>{if(typeof v==='number')return v;if(typeof v==='boolean')return+v;if(v===null||v===undefined||typeof v==='object')return null;const s=String(v).trim();return s!==''&&!isNaN(+s)?+s:null;};
  const fn={sprintf,settimer,maketimer,maketimestamp:()=>{let t0=T.t;return{stamp(){t0=T.t;},elapsedMSec:()=>(T.t-t0)*1000,elapsedUSec:()=>(T.t-t0)*1e6};},setlistener:(p,f,i,r)=>P.listen(p,function(...a){try{f.apply(undefined,a);}catch(e){warn('Zuhörer '+(p.p||p),e);}},i,r),_setlistener:(p,f,i,r)=>P.listen(p,f,i,r),removelistener:l=>P.unlisten(l),getprop,setprop,interpolate,props,math,D2R,R2D,NM2M:1852,M2NM:1/1852,FT2M:0.3048,M2FT:1/0.3048,KG2LB:2.20462262,LB2KG:0.45359237,LBS2KGS:0.45359237,KT2MPS:0.514444,MPS2KT:1.943844,GAL2LB:6.71,LB2GAL:1/6.71,
    abs:math.abs,int:v=>{const n=num(v);return n===null?null:Math.trunc(n);},num,rand:Math.random,srand:()=>0,size:v=>v==null?0:typeof v==='string'||Array.isArray(v)?v.length:Object.keys(v).length,append:(l,...x)=>{l.push(...x);return l;},keys:o=>o?Object.keys(o):[],contains:(o,k)=>o&&(Array.isArray(o)?o.includes(k)||k in o:k in o)?1:0,_delete:(o,k)=>{if(o)delete o[k];},_typeof:typ,ghosttype:()=>null,setsize:(l,n)=>{while(l.length<n)l.push(null);l.length=n;return l;},setSize:(l,n)=>fn.setsize(l,n),subvec:(l,a,n)=>n==null?l.slice(a):l.slice(a,a+n),pop:l=>l.pop()??null,sort:(l,f)=>l.slice().sort(f||((a,b)=>a<b?-1:a>b?1:0)),cmp:(a,b)=>a<b?-1:a>b?1:0,streq:(a,b)=>String(a)===String(b)?1:0,
    find:(a,b)=>String(b).indexOf(a),left:(s,n)=>String(s).slice(0,Math.max(0,n)),right:(s,n)=>n>0?String(s).slice(-n):'',substr:(s,a,n)=>{s=String(s);if(a<0)a+=s.length;return n==null?s.slice(a):s.slice(a,a+n);},chr:c=>String.fromCharCode(c),split:(d,s)=>String(s).split(d),print:(...a)=>{if(opt.dbg)console.log(...a);},printf:(...a)=>{if(opt.dbg)console.log(sprintf(...a));},printlog:()=>{},logprint:()=>{},debug:{dump:()=>{},warn:x=>{if(opt.dbg)console.log(x);},string:String},die:x=>{throw new Error(String(x));},call:(f,a=[],m,ns,er)=>{try{return f.apply(m??undefined,a);}catch(e){if(er)er.push(String(e.message));return null;}},systime:()=>Date.now()/1000,id:x=>x,bits:{},closure:()=>null,caller:()=>null,compile:()=>()=>null,bind:f=>f,thisfunc:()=>null,
    string:{uc:s=>String(s).toUpperCase(),lc:s=>String(s).toLowerCase(),trim:(s,m)=>m<0?String(s).trimStart():m>0?String(s).trimEnd():String(s).trim(),match:(s,p)=>new RegExp('^'+String(p).replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$').test(s)?1:0,isdigit:c=>+(c>=48&&c<=57),isalpha:c=>+((c>=65&&c<=90)||(c>=97&&c<=122)),isalnum:c=>+((c>=48&&c<=57)||(c>=65&&c<=90)||(c>=97&&c<=122)),isspace:c=>+(c===32||c===9||c===10),replace:(s,a,b)=>String(s).split(a).join(b),squeeze:s=>String(s).replace(/\s+/g,' ').trim(),pad:(s,n)=>String(s).padStart(n),truncate:(s,n)=>String(s).slice(0,n),scanf:()=>0},
    geo:{normdeg:a=>((a%360)+360)%360,normdeg180:a=>{a=((a%360)+360)%360;return a>180?a-360:a;},Coord:{new:()=>({set_latlon(){return this;},distance_to:()=>0,course_to:()=>0})},aircraft_position:()=>({lat:()=>0,lon:()=>0,alt:()=>0})},
    gui:{popupTip:t=>{if(opt.tip)opt.tip(t);},Dialog:{new:()=>NIX},showDialog(){},menuEnable(){}},fgcommand:()=>1,addcommand:()=>1,removecommand:()=>1,resolvepath:p=>p,directory:()=>[],os:{path:{new:()=>({exists:()=>0})}},io:mitNix({read_properties:()=>null,write_properties:()=>null,readfile:()=>'',stat:()=>null,open:()=>null}),http:{load:()=>({done(){return this;},fail(){return this;}})},
    aircraft:mitNix({door:{new:(p,t,s)=>{const n=P.node(p,1),pn=n.getNode('position-norm',1);if(pn.v===undefined)pn.v=s||0;return RT.door={node:n,positionN:pn,swingtime:t,target:1,enable(){return this;},open(){interpolate(pn,1,t);},close(){interpolate(pn,0,t);},toggle(){this.move(tnum(pn.v)>0.5?0:1);},move(x){interpolate(pn,x,t);},setpos(x){pn.set(x);},getpos:()=>tnum(pn.v),stop(){}};}},light:{new:(p,s,sw)=>{const n=P.node(p,1),st=n.getNode('state',1);const l={node:n,sw,on:0,i:0,run(){if(!l.on)return;const on=sw?tnum(P.get(sw)):1;st.set(on&&l.i%2===0);l.i++;settimer(l.run,(Array.isArray(s)?s[l.i%s.length]:0.5)||0.1);},switch(v){l.on=v;if(v)l.run();return l;},stateN:st};l.switch(1);return l;}},data:{add(){},save(){},load(){}},livery:{init(){}},timer:{new:(p,res)=>{const n=P.node(p,1);let on=0,t0=0,acc=0;const w=()=>n.set(acc+(on?T.t-t0:0)),go=()=>{if(!on)return;w();settimer(go,res||1);};n.set(0);return{node:n,start(){if(!on){on=1;t0=T.t;go();}return this;},stop(){if(on){acc+=T.t-t0;on=0;w();}return this;},reset(){acc=0;t0=T.t;w();return this;},apply(){},save(){}};}},steering:{init(){}},tyresmoke_system:{new:()=>({})},lowpass:{new:c=>({c,v:null,set(x){this.v=x;},filter(x){this.v=this.v===null?x:this.v+(x-this.v)*0.1;return this.v;},get(){return this.v;}})}}),
    globals:{},view:mitNix({index:0}),controls:mitNix({}),effects:NIX,draims:NIX,canvas_nd:NIX,canvas_dcdu:NIX,canvas_qnh:NIX,Dialogs:NIX,save:NIX,Simbrief:NIX,screen:{log:{write(){}}},vector:{},locale:{}};
  const Vec={new(l,n){const o=Object.create(Vec);o.name=n;o.vector=l?l.slice():[];o._changed();return o;},append(x){this.vector.push(x);this._changed();return this;},extend(l){this.vector.push(...l);this._changed();return this;},insert(i,x){this.vector.splice(i<0?this.vector.length+i+1:i,0,x);this._changed();return this;},
    pop(i){const r=i==null?this.vector.pop():this.vector.splice(i<0?this.vector.length+i:i,1)[0];this._changed();return r??null;},remove(x){const i=this.vector.indexOf(x);if(i>=0)this.vector.splice(i,1);this._changed();return this;},contains(x){return this.vector.includes(x)?1:0;},index(x){return this.vector.indexOf(x);},clear(){this.vector=[];this._changed();return this;},size(){return this.vector.length;},_changed(){},copy(){return Vec.new(this.vector);},sort(f){this.vector.sort(f);return this;},getValue(i){return this.vector[i]??null;}};
  const Hsh={new(h){const o=Object.create(Hsh);o.hash=h||{};return o;},set(k,v){this.hash[k]=v;return this;},get(k){return this.hash[k]??null;},contains(k){return k in this.hash?1:0;},getKeys(){return Object.keys(this.hash);},clear(){this.hash={};return this;}};
  fn.std={Vector:Vec,Hash:Hsh,String:{new:s=>({s,size:()=>s.length})},min:math.min,max:math.max};
  // Emesary: Meldungen zwischen den Programmteilen
  const reg=[];const em={GlobalTransmitter:{Register:r=>{if(!reg.includes(r))reg.push(r);return r;},DeRegister:r=>{const i=reg.indexOf(r);if(i>=0)reg.splice(i,1);},NotifyAll:n=>{for(const r of reg.slice())try{r.Receive(n);}catch(e){warn('Empfänger '+r.Ident,e);}},OverrunDetection(){},IsFailed:()=>0,Recipients:reg},Transmitter:{ReceiptStatus_OK:0,ReceiptStatus_Fail:1,ReceiptStatus_Abort:2,ReceiptStatus_Finished:3,ReceiptStatus_NotProcessed:-1,Register:r=>em.GlobalTransmitter.Register(r)},Recipient:{new:i=>({Ident:i,Receive:()=>-1,RecipientActive:1,del(){}})},Notification:{new:(t,i)=>({NotificationType:t,Ident:i,IsDistinct:1,FromIncomingBridge:0})}};
  fn.emesary=em;
  // Canvas
  const CV=[],PL={};const canvas={Element:{GLOBAL:0,PARENT:1,LOCAL:2},Text:{},Path:{},new:o=>{const size=o.size||[1024,1024],r=new El({k:[]},null);r.root=1;const cv={r,size,view:o.view||size,bg:null,name:o.name,addPlacement(p){(PL[p.node]||(PL[p.node]=[])).push(cv);return cv;},createGroup(id){const g=new El({i:id,k:[]},r);r.kids.push(g);r.neuK();r.dirty=true;return g;},setColorBackground(...a){cv.bg=rgb(...a);r.dirty=true;return cv;},set(){return cv;},get:()=>null,del(){},data:{},update(){return cv;},getPath:()=>'canvas'};CV.push(cv);return cv;},parsesvg:(g,p)=>{const s=opt.svg&&opt.svg(p);if(!s){warn('SVG fehlt '+p);return 0;}for(const d of s.k)g.kids.push(new El(d,g));g.neuK();g.up();return 1;},Window:{new:()=>({set(){return this;},setCanvas(){return this;},getCanvas:()=>null})},_newCanvas:()=>null,get:()=>null};
  fn.canvas=canvas;
  return{RT,fn,T,tick:dt=>{tick(dt);ipTick();},CV,PL,warn,num:tnum};
}

// ---------- JSBSim-Bausteine ----------
const C=(x,a,b)=>x<a?a:x>b?b:x;
const T1=([I,D],x)=>{const n=I.length;if(!(x>I[0]))return D[0];if(x>=I[n-1])return D[n-1];let i=1;while(I[i]<x)i++;return D[i-1]+(D[i]-D[i-1])*(x-I[i-1])/((I[i]-I[i-1])||1);};
const T2=([H,R,V],r,c)=>{const n=R.length;const col=j=>T1([H,V[j]],c);if(!(r>R[0]))return col(0);if(r>=R[n-1])return col(n-1);let i=1;while(R[i]<r)i++;const a=col(i-1);return a+(col(i)-a)*(r-R[i-1])/((R[i]-R[i-1])||1);};
const T3=(B,r,c,t)=>{const f=b=>T2([b[1],b[2],b[3]],r,c),n=B.length;if(!(t>B[0][0]))return f(B[0]);if(t>=B[n-1][0])return f(B[n-1]);let i=1;while(B[i][0]<t)i++;const a=f(B[i-1]);return a+(f(B[i])-a)*(t-B[i-1][0])/((B[i][0]-B[i-1][0])||1);};
export const SYS={C,T1,T2,T3,Q:(a,b)=>b?a/b:0,FR:x=>x-Math.trunc(x),I1:a=>{const x=a[0],I=[],D=[];for(let i=1;i<a.length;i+=2){I.push(a[i]);D.push(a[i+1]);}return T1([I,D],x);},
  AS:(x,a,b,c,d)=>a===-1&&b===1?(x>=0?x*d:-x*c):c+(d-c)*C((x-a)/((b-a)||1),0,1),
  LF:(s,x,c1,dt)=>{if(s.o===undefined){s.o=x;s.x=x;return x;}const d=2+dt*c1,ca=dt*c1/d,cb=(2-dt*c1)/d;s.o=(x+s.x)*ca+s.o*cb;s.x=x;return s.o;},
  WF:(s,x,c1,dt)=>{if(s.o===undefined){s.o=0;s.x=x;return 0;}const d=2+dt*c1,ca=2/d,cb=(2-dt*c1)/d;s.o=(x-s.x)*ca+s.o*cb;s.x=x;return s.o;},
  LL:(s,x,c1,c2,c3,c4,dt)=>{if(s.o===undefined){s.o=x;s.x=x;}const d=2*c3+dt*c4;s.o=x*(2*c1+dt*c2)/d+s.x*(dt*c2-2*c1)/d+s.o*(2*c3-dt*c4)/d;s.x=x;return s.o;},
  IG:(s,x,c1,t,dt)=>{if(s.o===undefined){s.o=0;s.x=x;}if(t<0){s.o=0;s.x=0;}else if(!t){s.o+=dt*c1/2*(x+s.x);s.x=x;}return s.o;},
  AC:(s,x,up,dn,lag,dt)=>{x=+x;if(s.o===undefined){s.o=x;s.g=x;return x;}if(lag){const d=2+dt*lag;s.g=(s.g*(2-dt*lag)+2*dt*lag*x)/d;x=s.g;}const u=up?up*dt:1e30,w=dn?dn*dt:1e30,e=x-s.o;s.o+=e>u?u:e<-w?-w:e;return s.o;},
  KI:(s,x,P,dt)=>{const L=P.length-1;if(s.o===undefined){s.o=x;return x;}const t=C(x,P[0][0],P[L][0]);if(s.o!==t){let i=1;while(i<L&&P[i][0]<Math.max(s.o,t<s.o?s.o:s.o+1e-9))i++;const r=Math.abs(P[i][0]-P[i-1][0])/((P[i][1]||P[i-1][1])||1)*dt;s.o=t>s.o?Math.min(t,s.o+r):Math.max(t,s.o-r);}return s.o;},
  QZ:(x,b,a,c)=>{const g=(c-a)/Math.pow(2,b);return Math.floor((C(x,a,c)-a)/g)*g+a;},
  PI:(s,x,kp,ki,kd,tr,dt)=>{if(s.x===undefined){s.x=x;s.i=0;}const d=(x-s.x)/dt;if(tr<0)s.i=0;else if(!tr)s.i+=(1.5*x-0.5*s.x)*dt*ki;s.x=x;return kp*x+s.i+kd*d;},
  PR:(s,x,sec,g,dt)=>{if(s.x===undefined){s.x=x;s.a=0;}const v=(x-s.x)/dt;s.a=g>0?s.a*(1-g)+v*g:v;s.x=x;return x+s.a*sec;},
  PS:(s,x,kp,ki,a,b,dt)=>{s.i=s.i||0;const p=kp*x;const o=p+s.i+ki*x*dt;if(o>a&&o<b)s.i+=ki*x*dt;return C(p+s.i,a,b);},
  EX:(s,x,tf,dt)=>{if(s.o===undefined||!isFinite(s.o)||tf<=0){s.o=x;return x;}const a=1/(tf/dt+1);s.o=a*x+(1-a)*s.o;return s.o;},
  NS:(s,x,r,dt)=>{if(s.o===undefined){s.o=x;return x;}const m=r*dt;s.o+=C(x-s.o,-m,m);return s.o;},
  DV:(s,x,tf,dt)=>{if(s.x===undefined){s.x=x;return 0;}const v=(x-s.x)*(tf||1)/dt;s.x=x;return v;},
  MO:(s,S,R,t,dt)=>{S=!!S;if(R){s.o=0;s.t=0;}else if(S&&!s.p){s.o=1;s.t=0;}else if(s.o){s.t+=dt;if(s.t>=t)s.o=0;}s.p=S;return s.o?1:0;},
  FF:(s,S,R,sr)=>{if(S&&R)s.o=sr?1:0;else if(S)s.o=1;else if(R)s.o=0;return s.o?1:0;}};
