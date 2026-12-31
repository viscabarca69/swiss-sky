# /tmp/mk: Prüfwurzel aus dev mit Marken
rm -rf /tmp/mk; mkdir /tmp/mk; for f in /home/claude/dev/*; do b=$(basename $f); [ $b = js ] || ln -s $f /tmp/mk/$b; done; cp -r /home/claude/dev/js /tmp/mk/js
python3 - <<'P'
import re
p='/tmp/mk/js/main.js';s=open(p).read()
MK=lambda t:"(window.__M=window.__M||[]).push([Date.now(),'%s']);window.__gc&&window.__gc();"%t
def vor(s,a,t):
    assert s.count(a)==1,(a,s.count(a));return s.replace(a,MK(t)+a)
for a,t in [("  const {H,LK}=await buildGrid(",'grid'),("  snapRivers(S);",'rivers'),("  world=await buildWorld(",'world'),("  orthoUp=initOrtho(",'ortho'),("  env=createEnv(renderer,scene,Q)",'env'),("  himmelNeu(H);\n  buildComposer",'himmel'),("  airports=buildAirports(",'airports'),("  try{helipads=buildHelipads(",'heli'),("  traffic=createTraffic(",'traffic'),("  attr=createAttractions(",'attr'),("  try{groundT=createGround(",'ground'),("  {const cl=world.cityLights",'glow'),("  try{world.water.userData.far=90000",'schlank'),("  menuCam(0);world.updateTrees(cam.position,true);\n  prog(",'trees'),("  LEI.start();if(!HANDY)",'lei'),("  showMenu();if(window.__deskGo)",'menu'),("  if(STUFE<2)dataStart(true);stelle(",'late')]:s=vor(s,a,t)
s=s.replace("try{await PK.finalize(",MK('finalize')+"try{await PK.finalize(").replace("try{await traffic.prewarm(",MK('prewarm')+"try{await traffic.prewarm(").replace("return world.late();})",MK('hausl')+"return world.late();})").replace("window.__lateDone=true;if(state==='menu')",MK('fertig')+"window.__lateDone=true;if(state==='menu')")
a='const prog=(p,t)=>{';assert a in s;s=s.replace(a,a+'window.__gc&&window.__gc();')
open(p,'w').write(s)
p='/tmp/mk/js/airports3d.js';s=open(p).read();i=s.index('export function buildAirports');h,s=s[:i],s[i:]
s=vor(s,"  const OSM=buildOsmTaxi(",'osmtaxi');s=vor(s,"  const apronAnchor=",'nach osmtaxi');s=s.replace("  for(const A of AIRPORTS){\n","  for(const A of AIRPORTS){(window.__M).push([Date.now(),'AP '+A.icao]);window.__gc&&window.__gc();\n",1);s=vor(s,"  const lights=makeGlow(lp",'licht');s=vor(s,"  {const bx=new THREE.Box3(),F=[]",'kleb');s=vor(s,"  {const rd=new Set(out.radars",'bake')
open(p,'w').write(h+s)
p='/tmp/mk/js/world3d.js';s=open(p).read()
P
