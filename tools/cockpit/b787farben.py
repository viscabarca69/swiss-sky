# Farben des L-787-Cockpits: helle, bläulich graue Verkleidung statt fast Schwarz, ruhiger Teppich, scharfe Beschriftung oben (Vorlage 787-8, GPL v2)
from PIL import Image,ImageFilter
import numpy as np
B='/home/claude/fgq/787-8/Models/FlightDeck/';Z='/home/claude/ck/src/b787_'
def ton(f,fak,rgb,boden=0):
    i=Image.open(B+f).convert('RGBA');a=np.asarray(i).astype(float);l=a[...,:3].mean(2);m=np.clip(l*fak+boden,0,235)[...,None]*np.array(rgb);o=np.dstack([np.clip(m,0,255),a[...,3]]).astype(np.uint8);Image.fromarray(o).save(Z+f)
ton('shell.png',2.05,(.985,1.0,1.02),8)
ton('carpet.png',.95,(.92,.98,1.12),4)
ton('OHpanel_base.png',2.6,(.97,1.0,1.03),14);ton('OHpanel_panels.png',1.0,(1,1,1))
i=Image.open(B+'OHpanel_lettering.png').convert('RGBA');a=i.getchannel('A').resize((2048,2048),Image.BICUBIC);a=a.filter(ImageFilter.GaussianBlur(0.9));a=a.point(lambda v:max(0,min(255,int((v-52)*2.1))));o=Image.new('RGBA',(2048,2048),(236,238,236,0));o.putalpha(a);o.save(Z+'OHpanel_lettering.png')
