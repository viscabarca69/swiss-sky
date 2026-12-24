# Umgefärbte Bilder der Vorlagen erzeugen (nach /home/claude/ck/src; in cks.json bzw. a320pack.json unter «src» eingetragen)
import cv2,numpy as np,json,os
Z='/home/claude/ck/src/';hsv=lambda im:cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32)
def weg(n,h,im):o=cv2.cvtColor(h.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR);cv2.imwrite(Z+n,np.dstack([o,im[...,3:]]) if im.ndim==3 and im.shape[2]==4 else o)
# L-320neo/L-321neo: Blau weniger satt, dunkle Verkleidung aufgehellt (Fotos aus Airbus-Cockpits: blaugrau)
R='/home/claude/fgq/a320lego/Models/FlightDeck/res/'
for f in('fd_main.png','fd_other.png','fabric2.png','fd_leather.png','carpet2.png'):
    im=cv2.imread(R+f,-1);h=hsv(im);m=((h[...,0]>96)&(h[...,0]<124)&(h[...,1]>(30 if f.startswith('fd_') else 40))&(h[...,2]<235)).astype(np.float32);h[...,1]*=1-m*(.25 if f=='fabric2.png' else .40);V=h[...,2]
    if f in('fd_main.png','fd_other.png'):h[...,2]=V+m*np.where(V>14,46*np.exp(-((V-34)/30)**2),0)
    if f=='fd_leather.png':h[...,2]=np.minimum(V*2.1+6,235)
    weg('a320_'+f,h,im)
# L-350 und L-380: dunkle Verkleidungen etwas heller
for k in('a350','a380'):
    for t,f in json.load(open(f'/home/claude/ck/{k}.raw.json'))['tex'].items():
        if t.startswith(('cockpit','dashboard')) and 'seat' not in t:im=cv2.imread(f,-1);v=((im[...,:3].astype(np.float32)/255)**.76*255).astype(np.uint8);cv2.imwrite(f'{Z}{k}_{t}',np.dstack([v,im[...,3:]]) if im.shape[2]==4 else v)
# Ju-52: Blaustich weg
for t,f in json.load(open('/home/claude/ck/ju52.raw.json'))['tex'].items():
    im=cv2.imread(f,-1)
    if im is None or im.ndim==2 or t in('man18-ger.png','vario15.png','press10.png','asi-350.png'):continue
    h=hsv(im);m=((h[...,0]>100)&(h[...,0]<150)&(h[...,1]>14)).astype(np.float32)
    if m.mean()>.05:h[...,1]*=1-m*.88;weg('ju52_'+os.path.splitext(os.path.basename(t))[0].replace(' ','_')+'.png',h,im)
# L-747: violetter Blendschutzrand dunkelgrau
im=cv2.imread('/home/claude/fgq/747-8i/Models/Cockpit/ap_panel.png',-1);b=im[323:].astype(np.float32);g=b[...,:3].mean(-1,keepdims=True);bl=b[...,:1]>b[...,2:3]*1.02;b[...,:3]=np.where(bl,g*.42*np.array([.95,1.,1.03])+10,b[...,:3]*.72);im[323:]=b.clip(0,255).astype(np.uint8);cv2.imwrite(Z+'b748_ap.png',im)
