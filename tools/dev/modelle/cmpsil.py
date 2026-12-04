import sys
from PIL import Image,ImageChops,ImageOps
name,ours=sys.argv[1],sys.argv[2]
outs=[]
for v,o in [('side','S'),('top','T'),('front','F')]:
    a=Image.open(f'/tmp/fgs_{name}_{v}.png').convert('L')
    b=Image.open(f'/tmp/o_{ours}_{o}.png').convert('L').point(lambda x:255 if x>128 else 0)
    b=b.resize(a.size) if b.size!=a.size else b
    im=Image.merge('RGB',(a,b,b))  # rot = Vorbild allein, cyan = unseres allein, weiss = beide
    outs.append(im)
W=max(i.width for i in outs);H=sum(i.height for i in outs)
c=Image.new('RGB',(W,H));y=0
for i in outs:c.paste(i,(0,y));y+=i.height
c.save(f'/tmp/cmp_{ours}.png');print(c.size)
