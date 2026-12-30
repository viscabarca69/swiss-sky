cd /home/claude/tw; export VOLL=1 W=1280 H=720 RT=/home/claude/dev; bash re.sh stop; bash re.sh start | tail -1; rm -f /tmp/pv_*.png
bash neuf.sh titlis BRN false 21.8 | head -c 8;./re.sh "F.thr=.8;F.eng=.8;F.brake=true;A.G.cam=1;A.G.camSnap=true;await new Promise(r=>setTimeout(r,1500));return 1">/dev/null; K=3 bash bildt.sh /tmp/pv_a.png >/dev/null
./re.sh "const t=performance.now();while(performance.now()-t<30000)await new Promise(r=>setTimeout(r,200));return A.CK3.aktiv(A.G)"; K=3 bash bildt.sh /tmp/pv_b.png >/dev/null
bash neuf.sh rega BUO true 14 | head -c 8
bash bei.sh /tmp/pv_c.png 47.05350,8.29800,170 47.05620,8.28900,0 14 fair 220
ZT=60 ./re.sh "const t=performance.now();while(performance.now()-t<20000)await new Promise(r=>setTimeout(r,200));return 1" >/dev/null
bash bei.sh /tmp/pv_c.png 47.05350,8.29800,170 47.05620,8.28900,0 14 fair 60
bash bei.sh /tmp/pv_d.png 47.05250,8.30150,90 47.05420,8.29700,0 14 fair 60
bash bei.sh /tmp/pv_e.png 47.3640,8.5440,160 47.3760,8.5410,0 14 fair 200
bash bei.sh /tmp/pv_f.png 46.2050,6.1560,170 46.2050,6.1400,0 14 fair 200; bash re.sh stop; echo FERTIG
