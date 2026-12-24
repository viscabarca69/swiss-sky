// Kaltstart über die Checkliste ohne Browser: jeden Punkt ausführen, wenn der vorige erfüllt ist
import fs from 'fs';import zlib from 'zlib';
const R='/home/claude/swiss-sky/js/';const {start}=await import(R+'ck/a320.js');
const raw=zlib.gunzipSync(fs.readFileSync('/home/claude/ck/a320.ck')),n=raw.readUInt32LE(0),J=JSON.parse(raw.subarray(4,4+n));
const K={J,extra:k=>raw.subarray(4+n+J.extra[k][0],4+n+J.extra[k][0]+J.extra[k][1]).toString()};
const mode=process.argv[2]||'kalt';
const P={gearH:3,Vr:75,Vref:68,cls:'jet'},F={P,pos:{x:0,y:435,z:0},vel:{x:0,y:0,z:0,length(){return Math.hypot(this.x,this.y,this.z);}},q:{},onGround:true,gear:true,gearPos:1,flaps:0,thr:0,eng:0,autobrake:0,m:62000,fuel:6650,cold:mode==='kalt'?{bat:false,eng:[0,0],ok:false}:null};
const G={F,P,t:0,obj:[],look:{x:0,y:0}};let uhr=8*3600;
const T={toast:t=>console.log('   TOAST',t),plaetze:()=>[{icao:'LSZH',name:'ZURICH',lat:47.458,lon:8.548,elev:432,rw:[{id:'16',lat:47.4757,lon:8.536,hdg:155,len:3700}]}],euler:()=>({x:0,y:-2.7,z:0}),wind:()=>({x:1,y:0,z:1}),ll:()=>({lat:47.4757,lon:8.536}),S:{groundAt:()=>432,heightAt:()=>432},alpha:()=>0,temp:()=>14,uhr:()=>uhr,utc:1,nacht:()=>0,pisteAn:()=>false,qnh:()=>1022,ils:()=>null,klick(){},key:k=>console.log('key',k),dbg:1};
console.log=(o=>(...a)=>/Copyright|----|System:/.test(a[0])?0:o(...a))(console.log);
const A=await start({K,T,G});const S=A.S,step=s=>{for(let i=0;i<s*15;i++){uhr+=1/15;A.step(F,G,1/15);}};step(2);
const show=()=>console.log('   t',S.t.toFixed(0),'APU',S.apu.toFixed(0),'N2',S.n2.map(v=>v.toFixed(0)).join('/'),'EGT',S.egt.map(v=>v.toFixed(0)).join('/'),'AC1',S.get('systems/electrical/bus/ac-1'),'DCbat',S.get('systems/electrical/bus/dc-bat').toFixed(0),'bleed',S.get('systems/pneumatics/psi/apu-psi'),'master',S.get('ECAM/warnings/master-warning-light'),S.get('ECAM/warnings/master-caution-light'));
show();
for(let i=0;i<30;i++){const l=A.liste(G,F);const q=l.L.find(q=>!q.ok);if(!q){console.log('alles erledigt',l.n);break;}if(!q.id){console.log('- ',q.txt,'(von Hand)');S.koppel.Z.aP=1;continue;}q.q.tun(G,F);let w=0;while(!q.q.ok(G,F)&&w<140){step(1);w++;}console.log(q.q.ok(G,F)?'✓':'✗',l.n,'·',q.txt,w+'s',W(q));show();if(!q.q.ok(G,F))break;}
function W(q){return A.ids(q.q.re).length+' Teile';}
for(let i=1;i<9;i++){const m=S.P.get('ECAM/msg/line'+i);if(m)console.log('ECAM',m);}
