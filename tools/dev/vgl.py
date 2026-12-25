# vgl.py aus.jpg "Titel" bild:Beschriftung … – Bilder untereinander/nebeneinander mit Schildern (2 Spalten)
import sys
from PIL import Image,ImageDraw,ImageFont
aus,titel=sys.argv[1:3];B=[a.rsplit(':',1) for a in sys.argv[3:]];W=960;n=len(B);sp=2 if n>1 else 1
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26);g=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',36)
I=[]
for p,t in B:
    i=Image.open(p).convert('RGB');i=i.resize((W,round(W*i.height/i.width)),Image.LANCZOS)
    d=ImageDraw.Draw(i,'RGBA');b=d.textbbox((0,0),t,font=f);d.rounded_rectangle((14,14,14+b[2]+28,14+46),10,fill=(10,16,24,190));d.text((28,20),t,font=f,fill=(255,255,255));I.append(i)
z=[I[k:k+sp] for k in range(0,n,sp)];H=sum(max(i.height for i in r)+8 for r in z);o=Image.new('RGB',(W*sp+8*(sp-1),H+(70 if titel else 0)),(14,20,28));y=0
if titel:ImageDraw.Draw(o).text((20,14),titel,font=g,fill=(255,255,255));y=70
for r in z:
    for k,i in enumerate(r):o.paste(i,(k*(W+8),y))
    y+=max(i.height for i in r)+8
o.save(aus,quality=90);print(o.size)
