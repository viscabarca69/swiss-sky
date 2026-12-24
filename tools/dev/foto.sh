# foto.sh <flugzeug> <präfix> <blicke> – REPL neu starten und fotografieren (im Hintergrund)
cd /home/claude/tw; : > /tmp/ckf.txt; RT=/home/claude/dev W=1280 H=720 bash re.sh start > /tmp/st.txt 2>&1; bash ckf.sh $1 $2 $3 >> /tmp/ckf.txt 2>&1; echo FERTIG >> /tmp/ckf.txt
