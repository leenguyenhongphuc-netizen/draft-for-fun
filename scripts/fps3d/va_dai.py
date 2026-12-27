# Chạy sau pack.py cho sân dai: viền tuyết trên tường rào chỉ có đỉnh ở góc bị che nên nướng ra đen, tô lại màu tuyết
import gzip,json,struct,numpy as np
f='public/img/fps/level_dai.bin.gz'; d=bytearray(gzip.open(f).read()); n=struct.unpack('<I',d[:4])[0]; h=json.loads(d[4:4+n]); o=4+n; t=0
for e in h['props']:
    p=np.frombuffer(d,'<i2',e['n']*3,o+e['p']).reshape(-1,3)/32767*e['s']; c=np.frombuffer(d,'u1',e['n']*3,o+e['c']).reshape(-1,3).copy()
    x,y,z=np.abs(p[:,0]),p[:,1],np.abs(p[:,2]); q=(x>31.35)&(x<32.75)&(z>21.35)&(z<22.75)&(y>2.55)&(y<3.0)
    c[q&(y<2.8)]=(176,186,222); c[q&(y>=2.8)]=(238,243,255); t+=q.sum(); d[o+e['c']:o+e['c']+e['n']*3]=c.tobytes()
print('đỉnh vá',t); open(f,'wb').write(gzip.compress(bytes(d),9,mtime=0))
