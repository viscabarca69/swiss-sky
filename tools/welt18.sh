cd /home/claude/tw; export VOLL=1 W=1280 H=720; rm -f /tmp/w18_*.png
bash abft.sh l32n GVA /tmp/w18_a "9,17,5" "-4,1.5,2" 52 14,40,80,130
bei(){ bash bei.sh /tmp/w18_$1.png "$2" "$3" ${4:-14} fair 150; ZT=60 ./re.sh "const t=performance.now();while(performance.now()-t<9000)await new Promise(r=>setTimeout(r,100));return 1" >/dev/null; bash bildt.sh /tmp/w18_$1.png; }
bei b1 47.4505,8.5600,7 47.4522,8.5560,3; bei b2 47.0515,8.3065,28 47.0537,8.3105,4; bei b3 46.9385,7.7830,20 46.9412,7.7872,2; bei b4 47.0500,7.9500,7 47.0532,7.9532,4; bei b5 46.7535,8.0350,12 46.7552,8.0402,1; bei b6 47.2900,7.9500,12 47.2928,7.9450,1; bei b7 46.5900,8.0000,180 46.5780,8.0040,150; bei b8 47.4505,8.5600,7 47.4522,8.5560,3 22
echo FERTIG
