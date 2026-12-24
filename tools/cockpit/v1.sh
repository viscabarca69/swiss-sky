# v1.sh id '[[[eye],[target],fov],…]' – Rohmodell ansehen
. ~/env.sh; cd /home/claude/ck; K=${K:-raw} timeout 200 node view.mjs $1 "$2" /tmp/ck_ 2>&1 | grep -v "GL Driver\|^[0-9]* [0-9]*$\|404" | head -5; python3 -c "
from PIL import Image
import json,sys
n=len(json.loads(sys.argv[1]));W=Image.new('RGB',(1400,416*((n+1)//2)))
for i in range(n): W.paste(Image.open(f'/tmp/ck_{i}.png').convert('RGB').resize((700,416)),((i%2)*700,(i//2)*416))
W.save('/tmp/w.png')" "$2"
