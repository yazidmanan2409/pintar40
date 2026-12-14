M=0xFFFFFFFF
def rot(x,k): return ((x<<k)|(x>>(32-k)))&M
def mix(a,b,c):
    a=(a-c)&M; a^=rot(c,4); c=(c+b)&M
    b=(b-a)&M; b^=rot(a,6); a=(a+c)&M
    c=(c-b)&M; c^=rot(b,8); b=(b+a)&M
    a=(a-c)&M; a^=rot(c,16); c=(c+b)&M
    b=(b-a)&M; b^=rot(a,19); a=(a+c)&M
    c=(c-b)&M; c^=rot(b,4); b=(b+a)&M
    return a,b,c
def final(a,b,c):
    c^=b; c=(c-rot(b,14))&M
    a^=c; a=(a-rot(c,11))&M
    b^=a; b=(b-rot(a,25))&M
    c^=b; c=(c-rot(b,16))&M
    a^=c; a=(a-rot(c,4))&M
    b^=a; b=(b-rot(a,14))&M
    c^=b; c=(c-rot(b,24))&M
    return a,b,c
def w(k,i): return int.from_bytes(k[i:i+4],'little')
def hbe(data,seed):
    n=len(data); a=b=c=(0x9e3779b9+n+3923095)&M
    if seed!=0:
        s=seed&0xFFFFFFFFFFFFFFFF
        a=(a+(s>>32))&M; b=(b+(s&M))&M
        a,b,c=mix(a,b,c)
    k=data; l=n; o=0
    while l>=12:
        a=(a+w(k,o))&M; b=(b+w(k,o+4))&M; c=(c+w(k,o+8))&M
        a,b,c=mix(a,b,c); o+=12; l-=12
    t=k[o:]
    if l>=9:
        for i in range(8,l): c=(c+(t[i]<<(8*(i-8)+8)))&M
    if l>=8: b=(b+w(t,4))&M; a=(a+w(t,0))&M
    elif l>=5:
        for i in range(4,l): b=(b+(t[i]<<(8*(i-4))))&M
        a=(a+w(t,0))&M
    elif l>=4: a=(a+w(t,0))&M
    else:
        for i in range(l): a=(a+(t[i]<<(8*i)))&M
    a,b,c=final(a,b,c)
    r=((b<<32)|c)
    return r-(1<<64) if r>=(1<<63) else r
seed=424242424242; q="11111111-1111-4111-8111-111111111111"
exp={'A':-1127190832481836327,'B':-7201562534959402802,'C':762956107570687639,'D':-4658312624884698220,'E':3237381039622537689}
for l,v in exp.items():
    h=hbe((q+'|'+l).encode(),seed); print(l,h,h==v)
hp=hbe(('paper|'+q).encode(),seed); print('paper',hp,hp==-4446309741043659729)
hd=hbe(('item|'+q).encode(),seed); print('draw',hd,hd==7558380621902929876)
print(','.join(sorted(exp,key=lambda l:hbe((q+'|'+l).encode(),seed))))
