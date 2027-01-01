# loc.py <ausgabe.jpg> <typ,…> [max je typ] – Ausschnitte der grössten Funde
import sys,re
from PIL import Image,ImageDraw
aus,ids,mx=sys.argv[1],sys.argv[2].split(','),int(sys.argv[3]) if len(sys.argv)>3 else 4
T=[]
for id in ids:
    F=[];k=None
    for l in open(f'/tmp/lo/{id}.txt'):
        if l.startswith('##'):p=l.split();k=(p[2],p[3],p[4]);continue
        p=l.split();teil=re.sub(r'\[.*','',l.split('tief ')[1]).split(' ',1)[1].strip();bx=eval(l[l.rindex('['):]);cm=int(p[1])
        if re.search('ckGlas|kabFenster|klapptueren/Standard#(7a6640|6b6046|4a453b|17191b)|fgInner',teil) or p[0]=='B' or p[0]=='C' and cm<60:continue
        F.append((cm*(1 if p[0]=='A' else 2),p[0],k,(round(float(p[4])*2),round(float(p[6])*2),round(float(p[8])/2)),teil,bx,cm))
    F.sort(key=lambda q:-q[0]);S=set();n=0
    for cm,art,k,po,teil,bx,c in F:
        s=(art,abs(po[0]),po[1],po[2],teil)
        if s in S:continue
        S.add(s);im=Image.open(f'/tmp/lo/{id}_{k[0]}_{k[1]}.png').convert('RGB');W,H=im.size;a,f,e,g=bx;cx=(a+e)/2;cy=H-1-(f+g)/2;r=max(e-a,g-f)*.9+60
        q=im.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((300,300));d=ImageDraw.Draw(q);d.rectangle((0,0,300,24),fill=(0,0,60));d.text((3,1),f'{id} {k[0]} {k[1]} {art}{c}',fill='white');d.text((3,12),f'{[v/2 for v in po[:2]]+[po[2]*2]} {teil[:34]}',fill='white');T.append(q);n+=1
        if n>=mx:break
c=6;R=Image.new('RGB',(300*c,300*((len(T)+c-1)//c)))
for i,q in enumerate(T):R.paste(q,(i%c*300,i//c*300))
R.save(aus,quality=85);print(len(T))
