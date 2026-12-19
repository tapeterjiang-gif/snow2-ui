from pathlib import Path
import json,zipfile,hashlib
ROOT=Path(__file__).resolve().parents[2];GUIDE=ROOT/'ui-guide'
def manifest(directory):
 files=[]
 for p in sorted(directory.rglob('*')):
  if p.is_file() and p.name!='manifest.json':
   data=p.read_bytes();files.append({'file':p.relative_to(directory).as_posix(),'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
 (directory/'manifest.json').write_text(json.dumps({'formatVersion':1,'sourceRevision':'current-2026-11-14','files':files},ensure_ascii=False,indent=2))
def archive(name,files,prefix=None,base=GUIDE):
 files=sorted(set(files));target=GUIDE/name
 with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
  for p in files:
   if p.is_file():z.write(p,(Path(prefix)/p.relative_to(base) if prefix else p.relative_to(base)).as_posix())
 with zipfile.ZipFile(target) as z:
  assert z.testzip() is None
 return {'file':name,'files':len(files),'bytes':target.stat().st_size}
reports=[]
for folder in ['lvgl-home','lvgl-settings','orbit-handoff','flip-handoff']:
 directory=GUIDE/folder;manifest(directory);reports.append(archive('snow2-'+folder+'.zip',[p for p in directory.rglob('*') if p.is_file()],prefix='snow2-'+folder,base=directory))
clock=GUIDE/'flip-handoff'
weather=[*(clock/'assets/png').glob('weather-*.png'),*(p for p in (clock/'assets/svg').glob('*.svg') if not p.name.startswith('analog-')),clock/'weather.json',clock/'assets/LICENSE-Meteocons.txt',clock/'天气图标.md',clock/'weather-board.png']
reports.append(archive('snow2-weather.zip',weather,prefix='snow2-weather',base=clock))
home=[* (GUIDE/'lvgl-home/screens').glob('*.png'),*(GUIDE/'lvgl-home/components').glob('*.png'),*(GUIDE/'lvgl-home/assets/png').glob('*.png'),*(GUIDE/'lvgl-home/assets/svg').glob('*.svg'),*(GUIDE/'lvgl-home/docs').glob('*-redlines.svg')]
home.extend(GUIDE/'lvgl-home/prototype/assets/icons/environment-rating'/name for name in ['aqi.svg', 'co.svg', 'no2.svg', 'o3.svg', 'outdoor-humidity.svg', 'outdoor-temperature.svg', 'pm.svg', 'so2.svg', 'speed.svg', 'uv-index.svg'])
settings=[*(GUIDE/'lvgl-settings/components').glob('*.png'),*(GUIDE/'lvgl-settings/screens').glob('*.png'),*(GUIDE/'lvgl-settings/assets/png').glob('*.png'),*(GUIDE/'lvgl-settings/assets/svg').glob('*.svg'),GUIDE/'images/setting.png']
savers=[*(GUIDE/'orbit-handoff/assets/png').glob('*.png'),*(GUIDE/'orbit-handoff/assets/svg').glob('*.svg'),*(GUIDE/'flip-handoff/assets/png').glob('*.png'),*(GUIDE/'flip-handoff/assets/svg').glob('*.svg'),GUIDE/'images/clock.png']
calibration=[GUIDE/'images'/name for name in ['co2-prepare.png','co2-confirm.png','co2-running.png','co2-complete.png']]
for group in [home,settings,calibration]:group.append(GUIDE/'lvgl-settings/prototype/assets/icons/LICENSE-Framework7.txt')
for name,files in [('home.zip',home),('settings.zip',settings),('savers.zip',savers),('co2-calibration.zip',calibration),('snow2-ui.zip',home+settings+savers+calibration+list((GUIDE/'images/product').glob('*.png')))]:reports.append(archive(name,files))
(GUIDE/'package-verification.json').write_text(json.dumps({'sourceRevision':'current-2026-11-14','archives':reports,'allArchivesIntegrityChecked':True,'targetBoardVerified':False},ensure_ascii=False,indent=2))
print(json.dumps(reports,ensure_ascii=False))
