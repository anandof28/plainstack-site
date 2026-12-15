from PIL import Image,ImageDraw
from math import *
im=Image.new('RGB',(2400,2200),'white')
d=ImageDraw.Draw(im)
def v(t):
 r=2+.88*cos(3*t)
 return (r*cos(2*t+.5),r*sin(2*t+.5),1.18*sin(3*t))
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def unit(a):return [i/hypot(*a) for i in a]
pts=[]
for i in range(640):
 t=i*pi/320;p=v(t);a=unit([j-k for j,k in zip(v(t+.001),p)]);b=unit(cross(a,[0,0,1]));c=cross(a,b)
 for j in range(76):
  u=j*pi/38+t*2
  n=[cos(u)*m+sin(u)*l for m,l in zip(b,c)]
  x,y,z=[m+.67*l for m,l in zip(p,n)]
  y,z=.91*y+.414*z,.91*z-.414*y
  light=(n[2]*.91-n[1]*.414)
  color=(12,38,40) if i<345 else (144,213,0) if i<504 else (0,112,220)
  pts.append((z,x,y,color,light))
for z,x,y,col,l in sorted(pts):
 X=1200+318*x;Y=1110+318*y
 r=4.6+1.2*z+2.3*abs(l)
 d.ellipse((X-r,Y-r,X+r,Y+r),tuple(int(k+(255-k)*(.07+.34*(1-l)/2)) for k in col))
im.resize((1080,990),Image.Resampling.LANCZOS).save('assets/loop.webp',quality=90)
