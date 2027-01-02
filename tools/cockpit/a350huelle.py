# L-350: unlackierte Tafeln und Streben der Decke in der Farbe des übrigen Kopfpanels (Vorlage: rein weiss), überstehende Lamellen weg
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'baukasten.py')).read())
weg(lambda P,a,b:P['tex']=='' and P['name'] in('Cube.020',))
for P in PARTS:
    V=[v[0] for v in P['V']]
    if P['tex']=='' and V and P['name'].startswith('Cube.') and min(v[1] for v in V)>2.55:P['mats']=[[.235,.262,.300,*q[3:6],.12,.12,.12,18.0,q[10]] if min(q[:3])>.7 else q for q in P['mats']]
