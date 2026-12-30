. ~/env.sh; cd /home/claude/tw; python3 audit.py; rm -rf /tmp/au; cp /home/claude/dev/tools/acview.mjs acview_tmp.mjs; timeout 1500 node acview_tmp.mjs /home/claude/dev /tmp/au audit.json 2>&1 | grep -v "^ok" | cut -c1-300 | tail -5
python3 - <<'P'
from PIL import Image
import glob
for b in range(10):
    W=Image.new('RGB',(1950,1476))
    for p in (0,1):
        for j in range(6):
            try:i=Image.open(f'/tmp/au/{2*b+p:02d}_{j}.png').convert('RGB').resize((650,369))
            except Exception:continue
            W.paste(i,((j%3)*650,(p*2+j//3)*369))
    W.save(f'/tmp/au{b}.jpg',quality=88)
P
echo ENDE
