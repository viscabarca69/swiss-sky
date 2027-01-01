# ckteil.py <Models-Ordner> <ziel.ac>: nur die Innenteile aus F-35A.ac (Cockpit, Sitz, Haubenrahmen)
import sys,re
L=open(sys.argv[1]+'/F-35A.ac',errors='replace').read().split('\n')
W=re.compile(r'^(CanopyFrame|CanopyFrame2|CanopyFrameWire|CockpitControls1_1|LeftSideConsole_1|RightSideConsole_1|RightandLeftPanels_1|LeftpanelDisplay_1|RightPanelDisplay_1|LeftPedal_1|RightPedal_1|LeftSwitchesandKnobs|RightSwitchesandmiscParts_1|EjectionSeat_1|SeatandStraps|[A-Z]{2}_LOD_100)$')
H=[l for l in L[:200] if l.startswith('MATERIAL')];B=[];i=0
while i<len(L):
    if L[i].startswith('OBJECT poly'):
        j=i+1;n='';t=''
        while j<len(L) and not L[j].startswith('OBJECT'):
            if L[j].startswith('name '):n=L[j][5:].strip().strip('"')
            if L[j].startswith('texture '):t=L[j]
            j+=1
        if W.match(n) and not (n.endswith('LOD_100') and '35A-4' in t):B.append([q for q in L[i:j] if q.strip()])
        i=j
    else:i+=1
with open(sys.argv[2],'w') as f:
    f.write('AC3Db\n'+'\n'.join(H)+f'\nOBJECT world\nkids {len(B)}\n')
    for b in B:f.write('\n'.join(b)+'\n')
print(len(B),'Teile')
