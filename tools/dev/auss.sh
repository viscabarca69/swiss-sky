# auss.sh <ziel.png> 'vor,rechts,hoch' 'blick vor,rechts,hoch' <fov>  – Aussenkamera, die am Flugzeug hängt (laufende REPL)
cd /home/claude/tw; [ -n "$2" ] && ./re.sh "delete window.__dbgCam;const c=[$2],t=[$3];Object.defineProperty(window,'__dbgCam',{configurable:true,set(){},get(){const m=A.G&&A.G.model;if(!m)return null;const e=m.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1,f=[-e[8]/l,-e[10]/l],p=m.position,k=v=>[p.x+f[0]*v[0]-f[1]*v[1],p.y+v[2],p.z+f[1]*v[0]+f[0]*v[1]];return[...k(c),...k(t),${4:-45}];}});return 1" > /dev/null
ZT=300 bash bildt.sh $1 > /dev/null; echo $1
