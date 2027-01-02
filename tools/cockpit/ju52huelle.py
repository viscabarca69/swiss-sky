# Ju-52: Blaustich weg (Rahmen und Wände graugrün wie bei der Ju-Air), Waffenstand der Vorlage entfernt
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
for P in PARTS:P['mats']=[[.60,.63,.60,*q[3:]] if q[2]>q[0]*1.25 and q[2]>.5 else q for q in P['mats']]
weg(lambda P,a,b:P['name'].startswith(('lafette','gunner')) or P['tex']=='gunturret.png')
for P in PARTS:# Rahmen und Aussenhaut: gealtertes, mattes Blech statt weiss glänzend
    if P['tex'] in('frame2.png','ju52-1.png','cockpit.png'):P['mats']=[[q[0]*.56,q[1]*.585,q[2]*.56,*q[3:6],.10,.10,.10,14.0,q[10]] if min(q[:3])>.55 else q for q in P['mats']]

# Ledersitze statt der leeren Blechkästen, roter Kasten ohne Flecken
weg(lambda P,a,b:P['name'] in('leftseat','rightseat'))
MITTE=[0,.9,2.6];LJ=kachel('ju_leder.png',(74,46,30),'leder');STO=LJ
for s in(-1,1):sitz(s*.485,.240,2.93,.43,LJ,rueck=.50,lehne=0,gurt=(.34,.31,.22),boden=-.030,neig=7,faden=(.62,.50,.36),schale=(.34,.355,.34),kopf=0)
