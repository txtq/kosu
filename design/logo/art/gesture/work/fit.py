"""Schneider curve fit: turns a sampled edge into as few cubic segments as the tolerance allows."""
from math import *
sub=lambda a,b:(a[0]-b[0],a[1]-b[1]);dt=lambda a,b:a[0]*b[0]+a[1]*b[1]
def un(a):d=hypot(*a) or 1;return(a[0]/d,a[1]/d)
def ev(b,t):
    v=1-t;return tuple(v**3*b[0][i]+3*v*v*t*b[1][i]+3*v*t*t*b[2][i]+t**3*b[3][i] for i in(0,1))
def one(p,u,t1,t2):
    A,Z=p[0],p[-1];c00=c01=c11=x0=x1=0
    for q,t in zip(p,u):
        v=1-t;b0,b1,b2,b3=v**3,3*v*v*t,3*v*t*t,t**3
        a1=(t1[0]*b1,t1[1]*b1);a2=(t2[0]*b2,t2[1]*b2)
        r=tuple(q[i]-(A[i]*(b0+b1)+Z[i]*(b2+b3)) for i in(0,1))
        c00+=dt(a1,a1);c01+=dt(a1,a2);c11+=dt(a2,a2);x0+=dt(a1,r);x1+=dt(a2,r)
    D=c00*c11-c01*c01;L=hypot(*sub(A,Z))
    a,b=((x0*c11-x1*c01)/D,(c00*x1-c01*x0)/D) if abs(D)>1e-9 else (L/3,L/3)
    if a<1e-3*L or b<1e-3*L:a=b=L/3
    return(A,(A[0]+t1[0]*a,A[1]+t1[1]*a),(Z[0]+t2[0]*b,Z[1]+t2[1]*b),Z)
def fit(p,tol=.3,t1=None,t2=None):
    t1=t1 or un(sub(p[1],p[0]));t2=t2 or un(sub(p[-2],p[-1]))
    s=[0]
    for a,b in zip(p,p[1:]):s.append(s[-1]+hypot(*sub(a,b)))
    u=[x/s[-1] for x in s]
    for _ in range(25):
        b=one(p,u,t1,t2);nu=[]
        for q,t in zip(p,u):
            e=1e-4;d=ev(b,t);h=(ev(b,min(1,t+e)),ev(b,max(0,t-e)));g=((h[0][0]-h[1][0])/(2*e),(h[0][1]-h[1][1])/(2*e))
            nu.append(min(1,max(0,t-dt(sub(d,q),g)/(dt(g,g) or 1))))
        u=nu;u[0]=0;u[-1]=1
    er=[hypot(*sub(ev(b,t),q)) for q,t in zip(p,u)];m=max(er)
    if m<tol or len(p)<8:return[b]
    k=min(max(er.index(m),3),len(p)-4);tc=un(sub(p[k-1],p[k+1]))
    return fit(p[:k+1],tol,t1,tc)+fit(p[k:],tol,(-tc[0],-tc[1]),t2)
F=lambda q:'%g %g'%(round(q[0],1),round(q[1],1))
def cub(segs):return''.join('C'+' '.join(F(q) for q in s[1:]) for s in segs)
def edges(f,w,n=240):
    P=[f(i/n) for i in range(n+1)];L=[];R=[]
    for i in range(n+1):
        a,b=P[max(0,i-1)],P[min(n,i+1)];d=un(sub(b,a));h=w(i/n)/2
        L.append((P[i][0]+d[1]*h,P[i][1]-d[0]*h));R.append((P[i][0]-d[1]*h,P[i][1]+d[0]*h))
    return L,R
def stroke(f,w,tol=.3):
    L,R=edges(f,w);a=fit(L,tol);b=fit(R[::-1],tol)
    return'M'+F(L[0])+cub(a)+'L'+F(R[-1])+cub(b)+'Z',len(a)+len(b)+2
