cd /home/claude/ck; . ~/env.sh; N=${N:-1} bash mk1.sh $1 | cut -c1-300; node --max-old-space-size=5000 /home/claude/wip/ckfrei.mjs $1 ${2:-0.001} | head -1; python3 /home/claude/wip/ckpack.py $1 $1.ck "$(python3 -c "import json;print(json.dumps(json.load(open('/home/claude/ck/cks.json'))['$1']['p']))")" 2>&1 | tail -1
python3 -c "
import gzip,deflate;d=gzip.decompress(open('$1.ck','rb').read());z=deflate.gzip_compress(d,12);open('/home/claude/dev/data/ck/$1.bin','wb').write(z);print(len(z))"; node /home/claude/wip/mkfn.mjs $1.fn.json /home/claude/dev/js/ck/$1fn.js
