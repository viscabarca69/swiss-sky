# fotow.sh "<flugzeug:präfix:blicke> …" – wie fotos.sh, aber mit der laufenden REPL (kein Neustart)
cd /home/claude/tw; : > /tmp/ckf.txt
for q in $1; do IFS=: read p z b <<< "$q"; rm -f ${z}_*.png; echo "== $p" >> /tmp/ckf.txt; K=2 bash ckf.sh $p $z $b >> /tmp/ckf.txt 2>&1; done; echo FERTIG >> /tmp/ckf.txt
