process.argv[2]='warm';const only=process.argv[3];
let src=(await import('fs')).readFileSync('/home/claude/ck/ka.mjs','utf8');src=src.slice(0,src.indexOf('show();\nfor('));src=src.replace("process.argv[2]||'kalt'","'warm'");
const f='/home/claude/ck/_p.mjs';(await import('fs')).writeFileSync(f,src+`
Object.assign(F,{onGround:false,gearPos:0,gear:false,thr:.6,eng:.6});F.pos.y=2500;F.vel.x=150;F.vel.y=1;step(25);show();
const ecam=()=>{for(const q of ['ECAM/msg/line','ECAM/rightmsg/line'])for(let i=1;i<9;i++){const m=S.P.get(q+i);if(m)console.log('     '+(q[5]==='m'?'':'                    R ')+m+'  '+(S.P.get(q+i+'c')||''));}};
for(const q of A.W.PAN){if(${JSON.stringify(only||'')}&&q.id!==${JSON.stringify(only||'')})continue;S.pan=null;const r=A.W.panne(q.id,G);console.log('=== ',q.id,!!r);step(+process.argv[4]||8);ecam();for(const p of q.L){if(!p.ok(G,F)&&p.tun)p.tun(G,F);step(2);let w=0;while(!p.ok(G,F)&&w<90){step(1);w++;}console.log(p.ok(G,F)?' ✓':' ✗',p.t,w+'s',p.re?A.ids(p.re).length:'');}step(5);console.log('gelöst:',JSON.stringify(A.W.pannenTick(G,F)));step(3);ecam();}
`);await import(f);
