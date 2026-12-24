import sherpa_onnx,numpy as np,re,difflib,wave
def rec():
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder='pk/encoder.int8.onnx',decoder='pk/decoder.int8.onnx',joiner='pk/joiner.int8.onnx',tokens='pk/tokens.txt',model_type='nemo_transducer',num_threads=2)
def hear(R,x,sr=16000):
    s=R.create_stream();s.accept_waveform(sr,np.concatenate([np.zeros(sr//3,np.float32),x.astype(np.float32),np.zeros(sr//3,np.float32)]));R.decode_stream(s);return s.result.text
Z=['null','eins','zwo','drei','vier','fünf','sechs','sieben','acht','neun']
def zahl(m):
    return ' '+' '.join(Z[int(c)] for c in m[0])+' '
def n(t):
    t=t.lower();t=re.sub(r'(\d+)\.(\d{3})\b',r'\1\2',t);t=re.sub(r'(\d),(\d)',r'\1 komma \2',t);t=re.sub(r'\d+',zahl,t).replace('°',' grad ').replace('km/h','kilometer pro stunde')
    for a,b in (('zwei','zwo'),('foxtrott','foxtrot'),('romeo','romeo'),('louis','luis'),('julia','juliett'),('viktor','victor'),('kap','kap')): t=t.replace(a,b)
    return re.sub(r'[^a-zäöüéè ]',' ',t).split()
def score(a,b):
    A,B=n(a),n(b);return sum(m.size for m in difflib.SequenceMatcher(None,''.join(A),''.join(B),False).get_matching_blocks()),max(len(''.join(A)),1)
