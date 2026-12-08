"""Recolour Tallyo from indigo + coral / Gemini gradient to Royal & Sky blue. Idempotent. Usage: python3 recolour_royal.py <files...>"""
import re, sys
H = {
 # indigo family -> royal blue
 "4F46E5":"2563EB","4338CA":"1D4ED8","3730A3":"1E40AF","312E81":"1E3A8A","6366F1":"3B82F6","818CF8":"60A5FA","A5B4FC":"93C5FD","C7CBFF":"BFDBFE",
 "EEF0FF":"EFF6FF","E4E6FF":"DBEAFE","D9DCFF":"DBEAFE","E0E3FF":"DBEAFE","F5F5FF":"F0F7FF","F2F3FF":"EFF6FF","E8EAFF":"E0EDFF","ECEEFF":"EAF2FF","DEE1FF":"DBEAFE","D2D6FF":"CFE0FC","E9EBFF":"E5EFFD","F3F3FF":"EFF6FF","F3F1FF":"EFF6FF",
 "5B4FC4":"1D4ED8","7C76F0":"60A5FA","1E1B4B":"172554","262257":"1E3A8A","271ED2":"1E40AF","1E1B33":"152036","120F1E":"0E1422","14111F":"0F1522",
 # coral accent -> sky
 "FF7A59":"60A5FA","FF9478":"7DD3FC","FFA48D":"93C5FD","FFEDE7":"E0F2FE","C8401F":"0369A1","D9482B":"0369A1",
 # gemini gradient stops -> royal/sky
 "4285F4":"1E3A8A","9B72CB":"2563EB","D96570":"60A5FA","3A6FE0":"172554","7D5BC4":"1D4ED8","C25A6E":"3B82F6","2F64D8":"172554","7656C2":"1D4ED8","B9566C":"3B82F6",
 "1F3B8F":"172554","5B73E6":"2563EB","3558C9":"1E40AF",
 # lilac neutrals -> cool neutrals
 "F7F6FB":"F6F8FC","ECEBF3":"EBEEF5","EFEEF5":"EEF1F6","E7E6EE":"E5E8EF","F0EFF6":"EFF2F7","E2E0EA":"E1E5ED","D4D1DE":"D3D9E3","F6F5FB":"F5F7FB","F4F3F8":"F3F5F9",
 "E5E3EC":"E4E7EE","F2F1F8":"F1F4F9","F4F3FA":"F2F5FA","E8E7F5":"E3EAF6","8E8CA3":"8A94A6","5B5975":"56627A","6E6C86":"667085","2B2A3A":"1F2937","3A3850":"334155",
 "24232E":"222833","2C2A3A":"283244","1F1E28":"1C212B","15141C":"12151C","0F0E15":"0D1016","17161F":"151922","1A1922":"171B24","201F2A":"1C212C","211F2B":"1D222D",
 "25232F":"222834","A3A1B5":"9AA4B5","77758A":"748094","9D9BAE":"98A2B3","B8B6C8":"B3BCCB","E4E3EC":"E2E6ED","D8D7E2":"D5DBE5","14121F":"0F172A","5E6068":"5E6470",
}
RGB = {(79,70,229):(37,99,235),(255,122,89):(96,165,250),(155,114,203):(59,130,246),(66,133,244):(30,58,138),(217,101,112):(96,165,250),(99,102,241):(59,130,246),(67,56,202):(29,78,216)}
HEX = re.compile(r'(#|%23)([0-9a-fA-F]{6})(?![0-9a-zA-Z])')
RG = re.compile(r'(rgba?\(\s*)(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})')
TW = re.compile(r'rgb\((\d{1,3}) (\d{1,3}) (\d{1,3})(?=\s*/|\))')
def hx(m): t = H.get(m.group(2).upper()); return m.group(1) + t if t else m.group(0)
def rg(m):
    k = (int(m.group(2)), int(m.group(3)), int(m.group(4)))
    if k in RGB: r, g, b = RGB[k]; return f"{m.group(1)}{r}, {g}, {b}"
    t = H.get("%02X%02X%02X" % k); return f"{m.group(1)}{int(t[0:2],16)}, {int(t[2:4],16)}, {int(t[4:6],16)}" if t else m.group(0)
def tw(m):
    t = H.get("%02X%02X%02X" % tuple(int(m.group(i)) for i in (1, 2, 3))); return f"rgb({int(t[0:2],16)} {int(t[2:4],16)} {int(t[4:6],16)}" if t else m.group(0)
n = 0
for f in sys.argv[1:]:
    s = open(f, errors="surrogateescape").read(); t = TW.sub(tw, RG.sub(rg, HEX.sub(hx, s)))
    if t != s: open(f, "w", errors="surrogateescape").write(t); n += 1
print(n, "files recoloured")
