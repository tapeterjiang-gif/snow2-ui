from pathlib import Path
import json,hashlib,zipfile,re
root=Path(__file__).resolve().parents[1];folder=root/'device-fonts'
plans=json.loads((folder/'font-plan.json').read_text());font_files=list((folder/'c').glob('*.c'))
expected={p['prefix']+'_'+str(n) for p in plans for n in p['sizes']}
assert {p.stem for p in font_files}==expected
header=(folder/'c/snow_device_fonts.h').read_text()
assert set(re.findall(r'LV_FONT_DECLARE\((\w+)\)',header))==expected
assert len(set((folder/'characters-ui.txt').read_text()))==610
for p in font_files:
 text=p.read_text();assert ('const lv_font_t '+p.stem) in text or ('lv_font_t '+p.stem) in text
 assert 'Retain the corresponding notices' in text
# Check actual generated cmap coverage, not only the requested character lists.
build_plans=json.loads((folder/'build-plan.json').read_text())
for plan in build_plans:
 for size in plan['sizes']:
  text=(folder/'c'/(plan['prefix']+'_'+str(size)+'.c')).read_text()
  arrays={}
  for name,body in re.findall(r'static const uint16_t (unicode_list_\d+)\[\][^=]*=\s*\{(.*?)\};',text,re.S):
   body=re.sub(r'/\*.*?\*/','',body,flags=re.S)
   arrays[name]=[int(v,0) for v in re.findall(r'0x[0-9a-fA-F]+|\b\d+\b',body)]
  covered=set()
  for start,length,name in re.findall(r'\.range_start = (\d+), \.range_length = (\d+).*?\.unicode_list = (NULL|unicode_list_\d+)',text,re.S):
   start,length=int(start),int(length)
   covered.update(range(start,start+length) if name=='NULL' else (start+x for x in arrays[name]))
  missing={ord(c) for c in plan['symbols']}-covered
  assert not missing, (plan['prefix'],size,missing)
entries=[]
for p in sorted(folder.rglob('*')):
 if p.is_file() and p.name!='manifest.json':entries.append({'file':p.relative_to(folder).as_posix(),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(folder/'manifest.json').write_text(json.dumps({'canvas':[720,720],'fontCount':39,'uiCharacterCount':610,'bpp':4,'targetBoardVerified':False,'files':entries},ensure_ascii=False,indent=2))
for name,paths in [('snow2-device-fonts.zip',[p for p in folder.rglob('*') if p.is_file()]),('snow2-device-font-sources.zip',[p for p in (folder/'source').glob('*') if p.is_file()]+[folder/'README.md'])]:
 with zipfile.ZipFile(root/name,'w',zipfile.ZIP_DEFLATED) as z:
  for p in sorted(paths):z.write(p,'snow2-device-fonts/'+p.relative_to(folder).as_posix())
 with zipfile.ZipFile(root/name) as z:assert z.testzip() is None
 print(name,(root/name).stat().st_size)
