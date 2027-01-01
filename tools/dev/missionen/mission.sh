# mission.sh "<id …>" <ausgabe>
cd /home/claude/tw; . ~/env.sh; : > $2; n=0
for m in $1; do [ $((n%4)) = 0 ] && { bash re.sh stop >/dev/null 2>&1; RT=${RT:-/home/claude/dev} W=320 H=200 bash re.sh start > /tmp/re0.txt 2>&1; }; n=$((n+1)); echo "== $m" >> $2
ZT=420 HC=4000 ./re.sh "$(sed "s/@M/$m/g;s/@N/${NS:-9}/g;s/@L/${LIM:-4500}/g" /tmp/mission.js)" >> $2 2>&1; echo >> $2; done; bash re.sh stop >/dev/null 2>&1; echo ALLE >> $2
