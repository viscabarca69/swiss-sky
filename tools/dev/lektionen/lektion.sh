cd /home/claude/tw; . ~/env.sh; : > $2; n=0
for m in $1; do [ $((n%5)) = 0 ] && { bash re.sh stop >/dev/null 2>&1; RT=${RT:-/home/claude/dev} W=320 H=200 bash re.sh start > /tmp/re0.txt 2>&1; }; n=$((n+1)); ZT=260 ./re.sh "$(sed "s/@M/$m/g" /tmp/lektion.js)" >> $2 2>&1; echo >> $2; done; bash re.sh stop >/dev/null 2>&1; echo ALLE >> $2
