import sys,json,numpy as np
exec(open('/tmp/xsec.py').read().split('# unser Achsenmittelpunkt')[0])
def hw_at(segs,lat,up,y):
    # max |lat| of intersections of outline with horizontal line y
    best=0
    for a,b in segs:
        if (a[up]-y)*(b[up]-y)<=0 and a[up]!=b[up]:
            u=(y-a[up])/(b[up]-a[up]);x=abs(a[lat]+(b[lat]-a[lat])*u);best=max(best,x)
    return best
def stats(P,T,ax,lat,up,c,X):
    s=slice_mesh(P,T,ax,X);pts=np.array([p for sg in s for p in sg])
    top=pts[:,up].max();bot=pts[:,up].min()
    ys=np.linspace(bot+0.01,top-0.01,200);hws=[hw_at(s,lat,up,y) for y in ys];i=int(np.argmax(hws));ye=ys[i];hm=hws[i]
    u5=hw_at(s,lat,up,ye+0.5*(top-ye))/hm;u8=hw_at(s,lat,up,ye+0.8*(top-ye))/hm;l5=hw_at(s,lat,up,ye-0.5*(ye-bot))/hm;l8=hw_at(s,lat,up,ye-0.8*(ye-bot))/hm
    return [round(top-c,3),round(bot-c,3),round(ye-c,3),round(hm,3),round(u5,3),round(u8,3),round(l5,3),round(l8,3)]
Xs=[0.05,0.15,0.3,0.5,0.75,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,8,9,10,12,14,16,20,30]
print('ellipse ref: u5=%.3f u8=%.3f'%(np.sqrt(1-0.25),np.sqrt(1-0.64)))
for X in Xs:
    print(X,'FG',stats(FP,FT,0,2,1,0.79,X),' ours',stats(OP,OT,2,0,1,0.0,X))
