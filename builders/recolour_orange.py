"""Recolour Tallyo's green / lime / indigo accents to the Steadi orange. Idempotent."""
import re, glob, colorsys, sys
EXPL = {"3D2EFF":"F4641C","DDFF4A":"F4641C","1A7F45":"F4641C","2D5BFF":"F4641C","2E5BFF":"F4641C","1F44D6":"D24F10","A3E35A":"FF8A4C",
 "4C74FF":"FF8A4C","EEECFF":"FFEEE3","E7EDFF":"FFF1E8","4F5E00":"B8460D","0F5A36":"B8460D","E8F6E0":"FFEEE3","F4FFD1":"FFEEE3",
 "2A1ED6":"D24F10","1F9D55":"E85A14","6D4AFF":"FF7A33","34B248":"FF8A4C","1F8A4C":"E05510","D4F2BE":"FFDCC7","B8F000":"E0520F",
 "C4EBA8":"FFCDB0","CBEDB1":"FFD3B8","E3F6D4":"FFE8DA","C9C3FF":"FFCDB0","D9D4FF":"FFDCC7","E4E0FF":"FFE8DA","CFCAFF":"FFD3B8","6457FF":"FF8A4C",
 "9BBF00":"E0520F","CFF530":"FF7A33","8FD443":"FF8A4C","A6E35C":"FF8A4C","101633":"1C1410","1E2A66":"3A2416","1E1B4B":"2E1D14","2A1B4A":"2E1D14"}
KEEP = {"C8F25A","D4F777","ADEB66","25D366","12B76A","22C55E","16A34A","0E7A3A","0E6B34","E8F7EE","DCFCE7","BBF7D0","32D583","28C840","E5F7EC","F0FAF4","2FB344","14B8A0","DDF7F2","E3F8F3"}
def tr(h):
    h=h.upper(); h6=''.join(c*2 for c in h) if len(h)==3 else h
    if h6 in KEEP: return None
    if h6 in EXPL: return EXPL[h6]
    r,g,b=[int(h6[i:i+2],16)/255 for i in (0,2,4)]
    H,L,S=colorsys.rgb_to_hls(r,g,b); H*=360
    if not ((65<=H<=170 and S>=.2) or (222<=H<=265 and S>=.45)) or L<=.06 or L>=.985: return None
    if L<.16: nl,ns=L,.25
    elif L<.28: nl,ns=.38,.85
    elif L<.45: nl,ns=.5,.9
    elif L<.75: nl,ns=max(L,.55),.95
    else: nl,ns=L,1.0
    rr,gg,bb=colorsys.hls_to_rgb(21/360,nl,ns)
    return "%02X%02X%02X"%(round(rr*255),round(gg*255),round(bb*255))
def hexsub(m):
    pre,h=m.group(1),m.group(2); t=tr(h); return pre+t if t else m.group(0)
def rgbsub(m):
    r,g,b=int(m.group(2)),int(m.group(3)),int(m.group(4)); t=tr("%02X%02X%02X"%(r,g,b))
    if not t: return m.group(0)
    return f"{m.group(1)}{int(t[0:2],16)}, {int(t[2:4],16)}, {int(t[4:6],16)}"
HEX=re.compile(r'(#|%23)([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])')
RGB=re.compile(r'(rgba?\(\s*)(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})')
n=0
for f in sys.argv[1:]:
    s=open(f,errors='surrogateescape').read()
    # don't touch colour-pickers' option lists of user-chosen swatches? they recolour too; fine
    t=RGB.sub(rgbsub,HEX.sub(hexsub,s))
    if t!=s: open(f,'w',errors='surrogateescape').write(t); n+=1
print(n,"files recoloured")
