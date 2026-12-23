from brush import *
def cross(A, B, n=48):
    """where two outlines cross: (segment, t) on each"""
    out = []
    for i, a in enumerate(A):
        P = [at(a, k/n) for k in range(n+1)]
        for j, b in enumerate(B):
            Qs = [at(b, k/n) for k in range(n+1)]
            if min(p.real for p in P) > max(q.real for q in Qs) or max(p.real for p in P) < min(q.real for q in Qs): continue
            for k in range(n):
                for m in range(n):
                    p, r = P[k], P[k+1]-P[k]; q, s = Qs[m], Qs[m+1]-Qs[m]; den = (r.conjugate()*s).imag
                    if abs(den) < 1e-12: continue
                    t = ((q-p).conjugate()*s).imag/den; v = ((q-p).conjugate()*r).imag/den
                    if 0 <= t < 1 and 0 <= v < 1: out.append((i+(k+t)/n, j+(m+v)/n))
    return out
def cut(C, a, b):
    """the part of an outline from a to b, going forwards"""
    n = len(C); b = b if b > a else b+n; out = []; i = int(a)
    while i < b:
        s = C[i % n]; lo = max(a-i, 0); hi = min(b-i, 1)
        if hi < 1: s = split(s, hi)[0]
        if lo > 0: s = split(s, lo/hi)[1]
        if hi-lo > 1e-6: out.append(s)
        i += 1
    return out
def inside(p, C, n=40):
    P = [at(s, k/n) for s in C for k in range(n)]; w = False
    for i in range(len(P)):
        a, b = P[i-1], P[i]
        if (a.imag > p.imag) != (b.imag > p.imag) and p.real < (b.real-a.real)*(p.imag-a.imag)/(b.imag-a.imag)+a.real: w = not w
    return w
def join(A, B, r=5):
    A, B = orient(A), orient(B); X = cross(A, B); assert len(X) == 2, X
    (a0, b0), (a1, b1) = X
    pa = max((cut(A, a0, a1), cut(A, a1, a0)), key=lambda c: not inside(at(c[len(c)//2], .5), B))
    pb = max((cut(B, b0, b1), cut(B, b1, b0)), key=lambda c: not inside(at(c[len(c)//2], .5), A))
    if abs(pa[-1][3]-pb[0][0]) > 1: pb = pb[::-1] and rev(pb)
    c = pa+pb; c = [s for s in c if abs(s[3]-s[0]) > .3]
    for i in range(len(c)): # close hairline gaps
        n = (i+1) % len(c); s = c[n]; c[n] = (c[i][3], s[1]+c[i][3]-s[0], s[2], s[3])
    return soften(c, 0, inner=r)
