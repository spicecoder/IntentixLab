# Exhaustive check: over all 3,674,160 positions of a 2x2 (one corner fixed),
# count distinct colours on the three visible faces (U, F, R) and confirm that
# at least one colour from each opposite pair is always visible. Run: python3 verify_three_faces.py
import itertools, collections
# faces as normals in math coords: R=+x, L=-x, U=+y, D=-y, F=+z, B=-z
F={'R':(1,0,0),'L':(-1,0,0),'U':(0,1,0),'D':(0,-1,0),'F':(0,0,1),'B':(0,0,-1)}
inv={v:k for k,v in F.items()}
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def dot(a,b): return sum(x*y for x,y in zip(a,b))
pos=[]
for sx in(1,-1):
  for sy in(1,-1):
    for sz in(1,-1):
      n1=(0,sy,0); a=(sx,0,0); b=(0,0,sz)
      order=[n1,a,b] if dot(cross(n1,a),b)>0 else [n1,b,a]
      pos.append(tuple(inv[n] for n in order))
fixed=pos.index(('D','B','L')) if ('D','B','L') in pos else pos.index(('D','L','B'))
others=[i for i in range(8) if i!=fixed]
VIS={'U','F','R'}
# colour of a face = its letter (piece colours = home faces)
hist=collections.Counter(); pairs_ok=True
for perm in itertools.permutations(others):
  for tw in itertools.product(range(3),repeat=6):
    t7=(-sum(tw))%3; tws=tw+(t7,)
    seen=set()
    for slot,piece,t in zip(others,perm,tws):
      for k,face in enumerate(pos[slot]):
        if face in VIS: seen.add(pos[piece][(k-t)%3])
    hist[len(seen)]+=1
    for a,b in (('U','D'),('R','L'),('F','B')):
      if a not in seen and b not in seen: pairs_ok=False
tot=sum(hist.values())
print(tot); 
for k in sorted(hist): print(k, hist[k], f"{100*hist[k]/tot:.3f}%")
print('one of each opposite pair always visible:',pairs_ok)
