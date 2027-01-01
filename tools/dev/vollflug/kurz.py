import re,sys
t=open(sys.argv[1]).read().split('== ')
for b in t[1:]:
    L=b.split('\n');g=lambda k:next((l for l in L if l.startswith(k)),'')
    m=re.search(r'"n":"(.)"',b);print(L[0],'|',g('ab nach'),'|',g('Anflug')[:28],'|',g('steht') or g('ABSTURZ')[:60] or g('Zeit um') or '—','| min',re.sub(r'.*7 km | m, grösste Querlage',' ',g('kleinste')),'| Note',m and m.group(1),re.findall(r'\["(\w+)",([\d.]+),"([^"]+)"',b) and ' '.join(x[2] for x in re.findall(r'\["(\w+)",([\d.]+),"([^"]+)"',b)[:3]),'|',g('AP ')[:60])
    if '-v' in sys.argv:print('   ',g('tief')[:330]);print('   ',g('unter')[:260]);print('   ',g('Phasen')[:200])
