cd /home/claude/tw; export VOLL=1 W=1280 H=800 RT=/home/claude/dev; bash re.sh stop; bash re.sh start | tail -1; rm -f /tmp/lz_*.png
bash neuf.sh rega BUO true 14 | head -c 10
v(){ bash bei.sh /tmp/lz_$1.png "$2" "$3" ${4:-14} fair ${5:-60}; }
v top 47.05100,8.3075,620 47.05135,8.3075,0 14 260
ZT=60 ./re.sh "const t=performance.now();while(performance.now()-t<25000)await new Promise(r=>setTimeout(r,200));return 1" >/dev/null
./re.sh "let n=0,m=0;A.scene.traverse(o=>{if(o.name&&o.name.startsWith('luz-')){n+=o.geometry.attributes.position.count/3;m++;}});return m+' Netze '+n+' Dreiecke'"



v nah 47.05215,8.30850,16 47.05130,8.30720,8

v nacht 47.05110,8.30620,9 47.05170,8.30760,10 21.6
echo FERTIG
