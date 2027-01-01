# QQ="typ:AP:ZIEL:ICAO:dauer:abstand …"
cd /home/claude/tw; . ~/env.sh; bash re.sh stop >/dev/null 2>&1; RT=/home/claude/dev W=320 H=200 bash re.sh start > /tmp/re0.txt 2>&1
for q in $QQ; do IFS=: read p a z i t d w u <<< "$q"; echo "== $q"; HC=9000 ZT=400 ./re.sh "$(sed "s/@AB/${AB:-0}/g;s/@P/$p/g;s/@A/$a/g;s/@Z/$z/g;s/@I/$i/g;s/@T/$t/g;s/@D/$d/g;s/@W/${w:-fair}/g;s/@U/${u:-light}/g" /tmp/dbg.js)"; echo; done; bash re.sh stop >/dev/null 2>&1
