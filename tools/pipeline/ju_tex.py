#!/usr/bin/env python3
# Tante Ju (16.37, Punkt 72): Farbbild und Reliefbild aus der Vorlage von FlightGear (ju52, GPL v2; js/pc12fg.js, JU52FG.tex im Stand 16.36).
# python3 ju_tex.py <vorlage.webp> <farbe.webp> <relief.webp> – Wellblech wird Relief statt aufgemalter Streifen, dazu Nieten, Blechstösse, Russ, Öl, schwarze Hauben,
# Blendschutz auf der Nase, Kennzeichen HB-LUI und Schriftzug.
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
S=2048;k=S/1200
a=Image.open(sys.argv[1]).convert('RGB').resize((S,S),Image.LANCZOS);A=np.asarray(a).astype(np.float32)/255
R,G,B=A[...,0],A[...,1],A[...,2];L=A.mean(2)
blau=(B>R*1.45)&(B>.12)&(R<.35);rot=(R>.45)&(G<.3)
leer=(L<.03)
# Streifen = hohe Frequenzen; grosse Schatten (Umgebungsverdeckung) bleiben in der Farbe
def weich(M,r):
    W=(~leer).astype(np.float32);f=lambda X:np.asarray(Image.fromarray(np.clip(X*255,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
    return f(M*W)/np.maximum(f(W),.02)
tief=weich(L,9);hoch=np.clip(L-tief,-.16,.16)
wand=(~leer)&(np.abs(R-B)<.12)&(L>.2)&(~rot)
relief=.5+hoch*1.9*wand+hoch*.55*rot
farbe=A.copy()
for c in range(3):farbe[...,c]=np.where(wand,A[...,c]-hoch*.72,A[...,c]);farbe[...,c]=np.where(rot,farbe[...,c]-hoch*.5,farbe[...,c])
# Dural: leicht warm-grau, feine Unterschiede von Blech zu Blech, Schlieren
rng=np.random.default_rng(5);n=np.asarray(Image.fromarray((rng.random((64,64))*255).astype(np.uint8)).resize((S,S),Image.BICUBIC)).astype(np.float32)/255-.5
n2=np.asarray(Image.fromarray((rng.random((512,40))*255).astype(np.uint8)).resize((S,S),Image.BICUBIC)).astype(np.float32)/255-.5
for c,m in enumerate((1.0,.995,.975)):farbe[...,c]=np.where(wand,farbe[...,c]*(1+.05*n+.03*n2)*m*.97,farbe[...,c])
h=L.copy();
for c,v in enumerate((.055,.058,.064)):farbe[...,c]=np.where(blau,v+(L-.15)*.22,farbe[...,c])
F=Image.fromarray(np.clip(farbe*255,0,255).astype(np.uint8));D=ImageDraw.Draw(F,'RGBA');E=Image.fromarray(np.clip(relief*255,0,255).astype(np.uint8));DE=ImageDraw.Draw(E)
P=lambda *q:tuple(int(round(v*k)) for v in q)
# Blendschutz: Oberseite der Nase bis zur Scheibe (Feld oben rechts), mattschwarz
M=Image.new('L',(S,S),0);ImageDraw.Draw(M).polygon([P(1096,66),P(1160,64),P(1196,72),P(1196,128),P(1160,134),P(1096,130)],fill=255);M=M.filter(ImageFilter.GaussianBlur(1.2));mm=np.asarray(M).astype(np.float32)/255*wand
f=np.asarray(F).astype(np.float32);f=f*(1-mm[...,None])+np.array([24,25,27],np.float32)*mm[...,None];F=Image.fromarray(f.astype(np.uint8));D=ImageDraw.Draw(F,'RGBA')
# Nietenreihen quer zum Wellblech: Rumpfseiten und Dach alle 0,55 m, Flügel alle 1,1 m
def nieten(x0,y0,x1,y1,schritt,senk=True,ab=4.2):
    q=x0 if senk else y0
    while q<(x1 if senk else y1):
        t=y0 if senk else x0
        while t<(y1 if senk else x1):
            x,y=(q,t) if senk else (t,q);X,Y=x*k,y*k
            if 0<=X<S and 0<=Y<S and wand[int(Y),int(X)]:D.ellipse([X-1.1,Y-1.1,X+1.1,Y+1.1],fill=(60,64,70,95));DE.ellipse([X-1.2,Y-1.2,X+1.2,Y+1.2],fill=172)
            t+=ab
        q+=schritt
nieten(200,196,1000,338,39);nieten(90,482,1190,625,39);nieten(200,12,1000,188,39)
nieten(30,800,640,1020,48);nieten(30,960,600,1190,48);nieten(790,600,985,1160,48,False);nieten(965,640,1190,1190,48,False)
# Nase und Wurzelverkleidung: Blechstösse
for x in(1052,1108,1152):D.line([P(x,222),P(x,300)],fill=(50,54,60,120),width=2)
for x in(148,92,48):D.line([P(x,510),P(x,590)],fill=(50,54,60,120),width=2)
# Russ hinter den Auspuffrohren (Rumpfbug unten, Flügelmotoren oben und unten) und Ölspuren
def fahne(x0,y0,x1,y1,b0,b1,st,c=(28,24,20)):
    N=60;W=Image.new('L',(S,S),0);w=ImageDraw.Draw(W)
    for i in range(N):
        t=i/N;x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;b=b0+(b1-b0)*t;w.ellipse([P(x-b,y-b)[0],P(x-b,y-b)[1],P(x+b,y+b)[0],P(x+b,y+b)[1]],fill=int(st*(1-t)**1.3))
    W=W.filter(ImageFilter.GaussianBlur(5*k/1.7));global F,D
    m=np.asarray(W).astype(np.float32)/255*wand;g=np.asarray(F).astype(np.float32);g=g*(1-m[...,None])+np.array(c,np.float32)*m[...,None];F=Image.fromarray(g.astype(np.uint8));D=ImageDraw.Draw(F,'RGBA')
fahne(1165,300,1010,322,5,13,120);fahne(38,578,190,604,5,13,120)
fahne(120,985,122,1062,5,9,95);fahne(985,722,1066,714,5,9,95);fahne(512,806,512,885,6,10,120);fahne(752,1070,838,1082,6,10,120)
# Schriften
fo=lambda g:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',int(g*k))
def text(s,x,y,g,rot=0,c=(20,22,26,240),sp=0,breit=1.0):
    f=fo(g);l=sum(f.getlength(ch) for ch in s)+sp*k*(len(s)-1);H=int(g*k*1.5);T=Image.new('RGBA',(int(l)+8,H),(0,0,0,0));t=ImageDraw.Draw(T);X=4
    for ch in s:t.text((X,H/2),ch,font=f,fill=c,anchor='lm');X+=f.getlength(ch)+sp*k
    if breit!=1:T=T.resize((int(T.width*breit),T.height),Image.LANCZOS)
    if rot:T=T.rotate(rot,expand=True,resample=Image.BICUBIC)
    F.paste(T,(int(x*k-T.width/2),int(y*k-T.height/2)),T)
text('HB-LUI',803,523,50,sp=2);text('HB-LUI',392,238,50,sp=2)
text('LUIS AIRLINES',352,545,19,sp=1.5);text('LUIS AIRLINES',822,259,19,sp=1.5)
text('LUI',400,1063,74,sp=8);text('HB',1064,1000,74,90,sp=8);text('HB',212,860,74,sp=8);text('LUI',841,778,74,90,sp=8)
F.save(sys.argv[2],quality=82,method=6);E.filter(ImageFilter.GaussianBlur(.6)).save(sys.argv[3],quality=72,method=6);F.resize((1200,1200)).save('/tmp/ju/f.jpg');E.resize((1200,1200)).save('/tmp/ju/e.jpg')
import os;print([os.path.getsize(p)//1000 for p in sys.argv[2:4]],'kB')
