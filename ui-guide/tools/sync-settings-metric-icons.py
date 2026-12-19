from pathlib import Path
import json,re,hashlib,shutil
root=Path(__file__).resolve().parents[2]
base=root/'assets/icons/environment-rating'
source_commit='5204b562622f71dec0ddc50c31555f9568715db1'
mapping={'thermometer':('temperature','assets/icons/dany2/temperature.svg'),'droplet':('humidity','assets/icons/dany2/humidity.svg'),'wind':('co2','assets/icons/material/air.svg'),'particles':('pm','assets/icons/material/blur_on.svg'),'speed':('speed','assets/icons/material/speed.svg'),'flask':('hcho','assets/icons/material/science.svg'),'noise':('noise','assets/icons/custom/noise.svg')}
icons={key:(base/(filename+'.svg')).read_text().strip() for key,(filename,_) in mapping.items()}
metadata={'reference':'https://tapeterjiang-gif.github.io/environment_rating/design.html','sourceRepository':'tapeterjiang-gif/environment_rating','sourceCommit':source_commit,'syncedOn':'2026-12-19','scope':'Settings environmental indicators; general function icons and brand assets remain unchanged.','icons':[]}
for key,(filename,upstream) in mapping.items():
 data=(base/(filename+'.svg')).read_bytes();sha=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
 metadata['icons'].append({'key':key,'file':filename+'.svg','upstreamPath':upstream,'gitBlobSha':sha,'sourceUrl':'https://github.com/tapeterjiang-gif/environment_rating/blob/'+source_commit+'/'+upstream,'license':'Apache-2.0' if '/material/' in upstream else 'Custom SVG supplied by environment_rating'})
(base/'sources.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2))
p=root/'settings.js';s=p.read_text()
block='// ENVIRONMENT_RATING_ICONS_BEGIN\nconst metricIcons = '+json.dumps(icons,ensure_ascii=False,indent=2)+';\nObject.keys(metricIcons).forEach(name=>{paths[name]=\'\'});\n// ENVIRONMENT_RATING_ICONS_END\n'
if '// ENVIRONMENT_RATING_ICONS_BEGIN' in s:s=re.sub(r'// ENVIRONMENT_RATING_ICONS_BEGIN[\s\S]*?// ENVIRONMENT_RATING_ICONS_END\n',lambda _:block,s)
else:s=s.replace('function settingIcon(title, target=',block+'function settingIcon(title, target=')
s=s.replace("'rating/noise':'volume'","'rating/noise':'noise'").replace("'sensor/co2':'sensor','sensor/manual':'sensor'","'sensor/co2':'wind','sensor/manual':'wind'")
s=s.replace("if (/噪音|音量/.test(title)) return 'volume';","if (/噪音/.test(title)) return 'noise';\n if (/音量/.test(title)) return 'volume';").replace("if (/校准|CO₂/.test(title)) return 'sensor';","if (/校准|CO₂/.test(title)) return 'wind';")
s=s.replace("'+icon('sensor')+'</span><span class=\"settings-row-copy\"><span class=\"settings-row-title\">校准 CO₂", "'+icon('wind')+'</span><span class=\"settings-row-copy\"><span class=\"settings-row-title\">校准 CO₂")
s=s.replace("const icon=n=>n==='apps'?", "const icon=n=>metricIcons[n]?metricIcons[n].replace('<svg ','<svg class=\"settings-metric-icon\" aria-hidden=\"true\" focusable=\"false\" '):n==='apps'?")
s=s.replace('settings.css?v=128','settings.css?v=129');p.write_text(s)
p=root/'settings.css';css=p.read_text();rule='.settings-content svg.settings-metric-icon,.settings-heading svg.settings-metric-icon{fill:currentColor;stroke:none}\n'
if rule not in css:p.write_text(css+'\n/* Preserve the official filled SVG geometry and each original viewBox. */\n'+rule)
for folder in ['lvgl-home','lvgl-settings']:
 proto=root/'ui-guide'/folder/'prototype'
 for name in ['settings.js','settings.css']:shutil.copy2(root/name,proto/name)
 shutil.copytree(base,proto/'assets/icons/environment-rating',dirs_exist_ok=True)
for p in [root/'device.html',root/'ui-guide/lvgl-home/prototype/index.html',root/'ui-guide/lvgl-settings/prototype/index.html']:
 p.write_text(p.read_text().replace('settings.js?v=133','settings.js?v=134'))
(root/'ui-guide/lvgl-settings/metric-icons.json').write_text(json.dumps(icons,ensure_ascii=False,indent=2))
print('Synced 7 environmental SVG icons from '+source_commit[:7])
