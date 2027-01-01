cd /home/claude/tw; . ~/env.sh; bash re.sh stop >/dev/null 2>&1; RT=/home/claude/dev W=320 H=200 bash re.sh start > /tmp/re0.txt 2>&1
for q in $QQ; do IFS=: read p a i <<< "$q"; echo "== $q"; ZT=200 ./re.sh "$(sed "s/@P/$p/g;s/@A/$a/g;s/@I/$i/g" /tmp/plan.js)"; echo; done; bash re.sh stop >/dev/null 2>&1
