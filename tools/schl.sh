# schl.sh <baum> <kurz> – Schlieren beim Start: T-12 in Bern, Nacht und Tag, 25 Bilder/s
cd /home/claude/tw; export VOLL=1 W=1280 H=720 RT=$1; bash re.sh start | tail -1
for st in 21.5 15;do bash neuf.sh titlis BRN false $st | head -c 30
./re.sh "const s=document.createElement('style');s.textContent='body>*:not(#c):not(script){visibility:hidden!important}#hud *{visibility:hidden!important}';document.head.appendChild(s);A.save.settings.quality='high';A.save.settings.kante='zeit';A.buildComposer();F.brake=false;F.thr=1;F.cold=null;F.eng=1;F.light=true;const f=new A.THREE.Vector3(0,0,-1).applyQuaternion(F.q);F.vel.copy(f).multiplyScalar(38);G.camSnap=true;A.G.warp=1e-6;A.__simStep(30,1/60);window.__DRAW=1;for(let i=0;i<16;i++){A.__simStep(3,1/75);await new Promise(r=>requestAnimationFrame(r));}window.__DRAW=0;return [F.vel.length(),F.onGround,!!A.BILD.zeit]" | tr '\n' ' '; ./re.sh /shot; cp /tmp/repl.png /tmp/sl_$2_$st.png; done
bash re.sh stop; echo ENDE
