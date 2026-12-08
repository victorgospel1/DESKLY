"""Recolour Tallyo from orange to indigo (primary) + coral (accent). Idempotent.
Usage: python3 recolour_indigo.py <files...>   (art2.js / games get the explicit map only)"""
import re, colorsys, sys
EXPL = {
 # primary orange -> indigo
 "F4641C":"4F46E5","E85A14":"4F46E5","FF6B2C":"4F46E5","FB6514":"4F46E5","F25D0D":"4F46E5","F96C1F":"4F46E5","FA752D":"6366F1","FF7A36":"6366F1",
 "D24F10":"4338CA","E0520F":"4338CA","E05510":"4338CA","C2410C":"4338CA","B8460D":"3730A3","B8440C":"3730A3","B3480F":"3730A3","8A3A08":"312E81",
 # light orange accent -> coral
 "FF8A4C":"FF7A59","FF7A33":"FF7A59","FF9F66":"FF9478","FB9C69":"FF9478","FCAB80":"FFA48D",
 # soft peach -> soft indigo
 "FFB27D":"A5B4FC","FFD3B8":"D9DCFF","FFE3D1":"E4E6FF","FFEEE3":"EEF0FF","FFF4EC":"F5F5FF","FFEFE6":"EEF0FF","FDE7D7":"ECEEFF",
 "FFF1E9":"F2F3FF","FFF1E8":"F2F3FF","FFE8DA":"E8EAFF","FFDCC7":"DEE1FF","FFCDB0":"D2D6FF","FFE9DC":"E9EBFF","FFE7DA":"E8EAFF",
 # warm darks -> indigo darks
 "3A1D0E":"1E1B4B","2A1F1A":"1E1B33","291F19":"1E1B33","17110E":"120F1E","2E1D14":"1E1B4B","3A2416":"262257","1C1410":"14111F",
 # warm neutrals -> cool neutrals
 "FAF8F5":"F7F6FB","EFECE7":"ECEBF3","F1EDE7":"EFEEF5","ECE9E4":"E7E6EE","F2EFEA":"F0EFF6","E5E1DB":"E2E0EA","D8D3CC":"D4D1DE",
 "FAF7F4":"F6F5FB","F7F5F2":"F4F3F8","E8E5E0":"E5E3EC","FFF4D6":"F3F1FF",
}
RGBX = {(244,100,28):(79,70,229),(255,138,76):(255,122,89),(200,242,90):(79,70,229),(232,90,20):(79,70,229),(210,79,16):(67,56,202),(249,108,31):(79,70,229),(255,159,102):(255,148,120)}
KEEP = {"C8F25A","25D366","1FA855","12B76A","1F9D55","22C55E","16A34A","3DD68C","E3F6EA","1F7A45"}
GENERIC = True
def tr(h):
    h=h.upper(); h6=''.join(c*2 for c in h) if len(h)==3 else h
    if h6 in KEEP: return None
    if h6 in EXPL: return EXPL[h6]
    if not GENERIC: return None
    r,g,b=[int(h6[i:i+2],16)/255 for i in (0,2,4)]
    H,L,S=colorsys.rgb_to_hls(r,g,b); H*=360
    if not (8<=H<=36 and S>=.55 and .2<=L<=.93): return None
    rr,gg,bb=colorsys.hls_to_rgb(243/360,L,min(1,S*.85))
    return "%02X%02X%02X"%(round(rr*255),round(gg*255),round(bb*255))
def hexsub(m):
    t=tr(m.group(2)); return m.group(1)+t if t else m.group(0)
def rgbsub(m):
    k=(int(m.group(2)),int(m.group(3)),int(m.group(4)))
    if k in RGBX: r,g,b=RGBX[k]; return f"{m.group(1)}{r}, {g}, {b}"
    t=tr("%02X%02X%02X"%k)
    return f"{m.group(1)}{int(t[0:2],16)}, {int(t[2:4],16)}, {int(t[4:6],16)}" if t else m.group(0)
HEX=re.compile(r'(#|%23)([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])')
RGB=re.compile(r'(rgba?\(\s*)(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})')
TWRGB=re.compile(r'rgb\((\d{1,3}) (\d{1,3}) (\d{1,3})(?=\s*/|\))')
def twsub(m):
    t=tr("%02X%02X%02X"%(int(m.group(1)),int(m.group(2)),int(m.group(3))))
    return f"rgb({int(t[0:2],16)} {int(t[2:4],16)} {int(t[4:6],16)}" if t else m.group(0)
n=0
for f in sys.argv[1:]:
    GENERIC = not (f.endswith('art2.js') or '/games' in f)
    s=open(f,errors='surrogateescape').read()
    t=TWRGB.sub(twsub,RGB.sub(rgbsub,HEX.sub(hexsub,s)))
    # logo arc: lime -> coral
    for a,b in [('stroke="#C8F25A"','stroke="#FF7A59"'),("stroke='%23C8F25A'","stroke='%23FF7A59'"),('stroke="%23C8F25A"','stroke="%23FF7A59"'),("stroke='#C8F25A'","stroke='#FF7A59'")]:
        t=t.replace(a,b)
    if t!=s: open(f,'w',errors='surrogateescape').write(t); n+=1
print(n,"files recoloured")
