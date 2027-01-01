# QQ="typ:AP:ZIEL:ICAO[:wetter:wind:stunde] …" bash voll.sh → /tmp/voll.txt
cd /home/claude/tw; . ~/env.sh; : > /tmp/voll.txt; n=0
for q in $QQ; do IFS=: read p a z i w u h <<< "$q"; [ $((n%2)) = 0 ] && { bash re.sh stop >/dev/null 2>&1; RT=${RT:-/home/claude/dev} W=320 H=200 bash re.sh start > /tmp/re0.txt 2>&1; }; n=$((n+1)); echo "== $q" >> /tmp/voll.txt
ZT=420 ./re.sh "$(sed "s/@P/$p/g;s/@A/$a/g;s/@Z/$z/g;s/@I/$i/g;s/@W/${w:-fair}/g;s/@U/${u:-light}/g;s/@H/${h:-13}/g" /tmp/voll.js)" >> /tmp/voll.txt 2>&1; echo >> /tmp/voll.txt; done; bash re.sh stop >/dev/null 2>&1; echo FERTIG >> /tmp/voll.txt
