# bau.sh <key> – bauen und nach dev kopieren
cd /home/claude/ck; bash mk2n.sh $1 2>&1 | tail -${2:-3}; cp /home/claude/neu/data/ck/$1.bin /home/claude/dev/data/ck/; cp /home/claude/neu/js/ck/$1fn.js /home/claude/dev/js/ck/
