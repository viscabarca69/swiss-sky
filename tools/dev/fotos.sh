# fotos.sh "<flugzeug:präfix:blicke> …" – mehrere Flugzeuge nacheinander, alle 3 neu starten
cd /home/claude/tw; : > /tmp/ckf.txt; n=0
for q in $1; do IFS=: read p z b <<< "$q"; [ $((n%3)) = 0 ] && RT=/home/claude/dev W=1280 H=720 bash re.sh start > /tmp/st.txt 2>&1; n=$((n+1)); rm -f ${z}_*.png; echo "== $p" >> /tmp/ckf.txt; K=2 bash ckf.sh $p $z $b >> /tmp/ckf.txt 2>&1; done; echo FERTIG >> /tmp/ckf.txt
