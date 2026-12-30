import json
D={'l32n':(37.6,2.6),'l320':(44.5,2.6),'l330':(63.8,3.6),'l340':(63.7,3.6),'l346':(75.4,3.6),'l350':(67,3.8),'l380':(72.7,5),'l747':(76.5,4.8),'foehn':(31,2.2),'m24':(17,1.3),'titlis':(14.4,1.2),'ju52':(19,1.4)}
J=[]
for i,(k,(L,r)) in enumerate(D.items()):
    for j,z in enumerate((-L/2+r*2.2,-L*.12)):J.append({'n':f'{i:02d}_{j}','id':k,'cam':[r*60,r*.35,round(z,2)],'at':[0,r*.25,round(z,2)],'fov':2.6,'W':975,'H':330})
json.dump(J,open('/home/claude/tw/fenster.json','w'))
