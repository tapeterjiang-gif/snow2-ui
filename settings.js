(()=>{
const productName='青萍空气检测仪';
const root=document.createElement('section');root.id='settings-page';root.hidden=true;document.querySelector('.screen').appendChild(root);
['pointerdown','pointerup','pointercancel'].forEach(type=>root.addEventListener(type,event=>event.stopPropagation()));
const style=document.createElement('link');style.rel='stylesheet';style.href='settings.css?v=pairing-layout';document.head.appendChild(style);
const nav=document.querySelector('.page-indicator');const navButton=document.createElement('button');navButton.type='button';navButton.setAttribute('aria-label','设置');navButton.setAttribute('aria-pressed','false');nav.appendChild(navButton);
const oldSetPage=setPage;
setPage=function(page){
 const isSettings=page==='settings';
 if(!isSettings)aiReturn=false;
 oldSetPage(isSettings?'indoor':page);
 if(!isSettings){
   updateOrigin=null;
   if(['downloading','verifying'].includes(firmware.phase))firmware.deferred=true;
 }
 root.hidden=!isSettings;
 syncStatusUpdate();
 navButton.classList.toggle('current',isSettings);
 navButton.setAttribute('aria-pressed',String(isSettings));
 if(!isSettings)return;
 currentPage='settings';
 hero.hidden=grid.hidden=outdoor.hidden=true;
 pageButtons.forEach(b=>{b.classList.remove('current');b.setAttribute('aria-pressed','false')});
 document.querySelector('.screen').setAttribute('aria-label',productName+'设置');
 document.querySelector('.foot').innerHTML='设置交互原型 · 可上下滑动查看全部分组。<span>修改仅作用于本地演示，不会操作真实设备</span>';
 renderSettings();
};
navButton.onclick=()=>{updateOrigin=null;path=[];setPage('settings')};
const paths={rating:'M12 5v16 M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z',wifi:'M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M9 16a4.5 4.5 0 0 1 6 0M12 20h.01',apps:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2M10 5h4M11 19h2M9 11h6m-3-3v6',display:'M4 4h16v12H4zM8 21h8m-4-5v5',sound:'M9 5v14M9 5l10-2v14M9 9l10-2M9 16c-8-3-8 8 0 3m10-5c-8-3-8 8 0 3',sensor:'M4 12h3l3-8 4 16 3-8h3',alert:'M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9m4 12h4',region:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18',system:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v6m0 4h.01',back:'m15 5-7 7 7 7',chevron:'m9 5 7 7-7 7',lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3'};
paths.matter='M12 3v18M12 3 4 8l8 5 8-5-8-5M4 8v8l8 5 8-5V8M4 16l8-5 8 5';
paths['language-units']='M3 5h12M9 3v2M5 8c2 4 5 7 9 9M13 5c-1 6-5 10-10 13M14 21l4-11 4 11m-6-4h4';
Object.assign(paths, {
 gear:'M9.5 3h5l.6 2.5 1.4.8 2.5-.7 2.5 4.3-1.9 1.8v1.6l1.9 1.8-2.5 4.3-2.5-.7-1.4.8-.6 2.5h-5l-.6-2.5-1.4-.8-2.5.7L2.5 15l1.9-1.8v-1.6L2.5 9.8 5 5.5l2.5.7 1.4-.8L9.5 3ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
 developer:'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
 unlink:'M10 6l2-2a5.66 5.66 0 0 1 8 8l-2 2M14 18l-2 2a5.66 5.66 0 0 1-8-8l2-2M3 3l18 18',
 trash:'M3 6h18M9 6V4h6v2M5 6l1 15h12l1-15M10 10v7m4-7v7',
 clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 11h18',
 thermometer:'M9 14.5V5a3 3 0 0 1 6 0v9.5a5 5 0 1 1-6 0M12 9v9',
 wind:'M3 8h9.5a2.5 2.5 0 1 0-2.5-2.5M2 12h16a3 3 0 1 0-3-3M4 16h8.5a2.5 2.5 0 1 1-2.5 2.5',
 droplet:'M12 3S5 11 5 15a7 7 0 0 0 14 0c0-4-7-12-7-12',
 particles:'M5 6h.01M12 4h.01M19 7h.01M8 12h.01M16 13h.01M4 18h.01M12 20h.01M20 19h.01',
 flask:'M9 3h6M10 3v7L4 19a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2l-6-9V3M7 15h10',
 volume:'M11 5 6 9H3v6h3l5 4V5M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 brightness:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5M17.5 6.5 19 5',
 moon:'M20 14a8.5 8.5 0 0 1-10-10 9 9 0 1 0 10 10',
 battery:'M3 6h15v12H3zM21 10v4M6 9h7v6H6z',
 location:'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 update:'M20 11a8 8 0 0 0-14-5L3 9m0-5v5h5M4 13a8 8 0 0 0 14 5l3-3m0 5v-5h-5',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 alarm:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 8v4l3 2M5 2 2 5m17-3 3 3M7 18l-2 3m12-3 2 3',
 restart:'M20 4v6h-6M20 10a8.5 8.5 0 1 0-.9 6.5',
 power:'M12 3v9M7 5a9 9 0 1 0 10 0',
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3V10',
 sliders:'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4'
});
// ENVIRONMENT_RATING_ICONS_BEGIN
const metricIcons = {
  "thermometer": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M10.875 33.778 C8.379 33.102 6.457 31.693 5.412 29.773 C3.979 27.140 4.352 24.307 6.438 21.985 L7.500 20.802 L7.501 13.713 C7.502 9.293 7.607 6.249 7.780 5.626 C8.142 4.321 9.821 2.642 11.126 2.280 C13.777 1.544 16.487 2.487 17.770 4.591 C18.213 5.317 18.248 5.934 18.249 12.972 L18.250 20.569 L19.232 21.635 C20.829 23.367 21.359 24.607 21.366 26.625 C21.371 28.103 21.256 28.584 20.631 29.716 C19.233 32.246 16.693 33.732 13.500 33.889 C12.469 33.939 11.287 33.889 10.875 33.778 Z M15.761 31.129 C19.350 29.316 19.911 25.604 17.002 22.925 L15.750 21.772 L15.742 13.823 C15.734 5.408 15.750 5.533 14.507 4.676 C13.359 3.885 11.122 4.338 10.507 5.486 C10.347 5.785 10.249 8.833 10.247 13.546 C10.245 17.714 10.181 21.350 10.105 21.625 C10.029 21.900 9.588 22.406 9.124 22.750 C7.885 23.669 7.179 25.070 7.179 26.610 C7.179 27.319 7.321 28.175 7.495 28.512 C8.195 29.869 9.582 30.985 11.248 31.531 C12.211 31.847 14.797 31.617 15.761 31.129 Z M12.004 27.939 C11.080 27.456 10.786 26.389 11.320 25.459 C11.700 24.796 11.750 23.852 11.750 17.280 C11.750 11.834 11.830 9.770 12.050 9.550 C12.437 9.163 13.563 9.163 13.950 9.550 C14.170 9.770 14.252 11.862 14.258 17.362 C14.265 23.572 14.330 24.959 14.633 25.360 C15.800 26.903 13.792 28.872 12.004 27.939 Z M23.944 19.451 C22.693 18.976 22.435 18.950 21.884 19.245 C21.395 19.507 21.114 19.518 20.627 19.296 C19.770 18.906 19.796 17.946 20.684 17.248 C21.232 16.817 21.617 16.731 22.621 16.812 C23.311 16.867 24.395 17.120 25.032 17.374 C26.181 17.832 26.193 17.831 26.878 17.292 C28.705 15.855 32.340 17.521 30.780 19.081 C30.304 19.557 30.178 19.574 29.361 19.279 C28.576 18.995 28.406 19.008 27.992 19.382 C27.260 20.044 25.584 20.073 23.944 19.451 Z M24.000 14.991 C23.024 14.535 22.755 14.504 21.974 14.760 C20.109 15.372 19.172 13.748 20.812 12.747 C21.865 12.105 23.117 12.118 24.730 12.789 L26.026 13.327 L26.985 12.789 C28.141 12.139 29.295 12.101 30.274 12.679 C31.255 13.258 31.433 13.928 30.780 14.581 C30.304 15.057 30.178 15.074 29.361 14.779 C28.573 14.494 28.406 14.507 27.985 14.889 C27.238 15.565 25.331 15.613 24.000 14.991 Z M24.000 10.477 C23.029 10.035 22.751 10.005 21.974 10.260 C20.109 10.872 19.172 9.248 20.812 8.247 C21.859 7.609 22.866 7.620 24.615 8.289 L26.024 8.829 L26.984 8.289 C28.123 7.649 29.001 7.608 30.130 8.144 C31.038 8.575 31.340 9.073 31.118 9.772 C30.920 10.397 30.103 10.603 29.242 10.247 C28.615 9.987 28.432 10.017 27.851 10.474 C26.989 11.152 25.486 11.153 24.000 10.477 Z\"/></svg>",
  "droplet": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M8.331 28.154 C5.960 27.381 4.068 25.585 3.352 23.429 C2.607 21.188 3.235 18.365 5.201 15.125 C6.378 13.185 10.029 7.930 10.365 7.691 C10.508 7.590 10.931 7.506 11.305 7.504 C11.873 7.501 12.192 7.807 13.250 9.375 C13.946 10.406 14.567 11.250 14.629 11.250 C14.692 11.250 14.918 10.832 15.131 10.322 C15.676 9.018 16.216 8.500 17.030 8.500 C18.124 8.500 18.350 9.210 17.714 10.648 C17.284 11.619 17.211 12.152 17.323 13.486 C17.399 14.390 17.626 15.578 17.828 16.127 C18.031 16.676 18.446 17.800 18.752 18.625 C19.229 19.912 19.289 20.453 19.174 22.433 C19.073 24.180 18.884 25.084 18.397 26.148 C17.759 27.541 17.743 27.554 16.814 27.438 C16.174 27.359 15.556 27.484 14.875 27.832 C13.604 28.481 9.893 28.664 8.331 28.154 Z M22.757 27.013 C22.561 26.646 22.620 26.214 22.998 25.254 C23.274 24.554 23.500 23.416 23.500 22.725 C23.500 22.034 23.041 19.704 22.479 17.547 C21.329 13.125 21.298 11.803 22.297 9.790 C22.752 8.872 23.024 8.608 23.578 8.544 C24.898 8.393 25.342 9.287 24.627 10.659 C24.021 11.821 24.176 14.006 25.125 17.677 C25.677 19.813 26.000 21.646 26.000 22.647 C26.000 24.321 25.459 26.331 24.810 27.062 C24.282 27.659 23.087 27.630 22.757 27.013 Z M29.735 27.107 C29.464 26.780 29.491 26.473 29.892 25.294 C30.566 23.313 30.454 21.209 29.503 18.000 C28.498 14.608 28.292 12.256 28.852 10.569 C29.359 9.042 29.971 8.435 30.890 8.544 C31.928 8.667 32.224 9.337 31.670 10.306 C30.808 11.813 30.861 13.064 31.972 17.478 C32.537 19.726 32.999 22.029 32.997 22.595 C32.993 23.865 32.423 26.074 31.888 26.891 C31.421 27.602 30.244 27.721 29.735 27.107 Z M12.475 26.232 C14.087 25.886 15.596 24.783 16.273 23.454 C16.704 22.610 16.785 22.117 16.680 20.965 C16.609 20.176 16.252 18.876 15.887 18.077 C15.267 16.720 11.678 11.139 11.258 10.880 C10.964 10.698 7.596 15.745 6.574 17.899 C4.986 21.242 5.357 23.717 7.687 25.331 C8.497 25.893 9.903 26.389 10.925 26.475 C11.090 26.489 11.788 26.379 12.475 26.232 Z\"/></svg>",
  "wind": "<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24\" viewBox=\"0 -960 960 960\" width=\"24\"><path d=\"M460-160q-32 0-59.5-16T356-220q-11-20-.5-40t32.5-20q13 0 23 8t18 18q5 7 13.5 10.5T460-240q17 0 28.5-11.5T500-280q0-17-11.5-28.5T460-320H120q-17 0-28.5-11.5T80-360q0-17 11.5-28.5T120-400h340q50 0 85 35t35 85q0 50-35 85t-85 35ZM120-560q-17 0-28.5-11.5T80-600q0-17 11.5-28.5T120-640h500q25 0 42.5-17.5T680-700q0-25-17.5-42.5T620-760q-16 0-30 7.5T568-731q-7 12-17 21.5t-24 9.5q-20 0-32.5-15t-6.5-32q14-42 50.5-67.5T620-840q58 0 99 41t41 99q0 58-41 99t-99 41H120Zm678 308q-20 9-39-2.5T740-288q0-14 9.5-23.5T771-328q14-8 21.5-22t7.5-30q0-25-17.5-42.5T740-440H120q-17 0-28.5-11.5T80-480q0-17 11.5-28.5T120-520h620q58 0 99 41t41 99q0 42-22 76.5T798-252Z\"/></svg>",
  "particles": "<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24\" viewBox=\"0 -960 960 960\" width=\"24\"><path d=\"M120-380q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm0-160q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm120 340q-17 0-28.5-11.5T200-240q0-17 11.5-28.5T240-280q17 0 28.5 11.5T280-240q0 17-11.5 28.5T240-200Zm0-160q-17 0-28.5-11.5T200-400q0-17 11.5-28.5T240-440q17 0 28.5 11.5T280-400q0 17-11.5 28.5T240-360Zm0-160q-17 0-28.5-11.5T200-560q0-17 11.5-28.5T240-600q17 0 28.5 11.5T280-560q0 17-11.5 28.5T240-520Zm0-160q-17 0-28.5-11.5T200-720q0-17 11.5-28.5T240-760q17 0 28.5 11.5T280-720q0 17-11.5 28.5T240-680Zm160 340q-25 0-42.5-17.5T340-400q0-25 17.5-42.5T400-460q25 0 42.5 17.5T460-400q0 25-17.5 42.5T400-340Zm0-160q-25 0-42.5-17.5T340-560q0-25 17.5-42.5T400-620q25 0 42.5 17.5T460-560q0 25-17.5 42.5T400-500Zm0 300q-17 0-28.5-11.5T360-240q0-17 11.5-28.5T400-280q17 0 28.5 11.5T440-240q0 17-11.5 28.5T400-200Zm0-480q-17 0-28.5-11.5T360-720q0-17 11.5-28.5T400-760q17 0 28.5 11.5T440-720q0 17-11.5 28.5T400-680Zm0 580q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm0-720q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm160 480q-25 0-42.5-17.5T500-400q0-25 17.5-42.5T560-460q25 0 42.5 17.5T620-400q0 25-17.5 42.5T560-340Zm0-160q-25 0-42.5-17.5T500-560q0-25 17.5-42.5T560-620q25 0 42.5 17.5T620-560q0 25-17.5 42.5T560-500Zm0 300q-17 0-28.5-11.5T520-240q0-17 11.5-28.5T560-280q17 0 28.5 11.5T600-240q0 17-11.5 28.5T560-200Zm0-480q-17 0-28.5-11.5T520-720q0-17 11.5-28.5T560-760q17 0 28.5 11.5T600-720q0 17-11.5 28.5T560-680Zm0 580q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm0-720q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm160 620q-17 0-28.5-11.5T680-240q0-17 11.5-28.5T720-280q17 0 28.5 11.5T760-240q0 17-11.5 28.5T720-200Zm0-160q-17 0-28.5-11.5T680-400q0-17 11.5-28.5T720-440q17 0 28.5 11.5T760-400q0 17-11.5 28.5T720-360Zm0-160q-17 0-28.5-11.5T680-560q0-17 11.5-28.5T720-600q17 0 28.5 11.5T760-560q0 17-11.5 28.5T720-520Zm0-160q-17 0-28.5-11.5T680-720q0-17 11.5-28.5T720-760q17 0 28.5 11.5T760-720q0 17-11.5 28.5T720-680Zm120 300q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Zm0-160q-8 0-14-6t-6-14q0-8 6-14t14-6q8 0 14 6t6 14q0 8-6 14t-14 6Z\"/></svg>",
  "speed": "<!-- Adapted from Material Symbols Rounded speed. The needle points to the normal VOC Index band. -->\n<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24\" viewBox=\"0 -960 960 960\" width=\"24\"><path d=\"M499.47 -459.92 A63 63 0 1 1 437.85 -353.18 L260.96 -508.49 A15.96 15.96 0 0 1 276.52 -535.45 Z M191.05 -646.79 A380 380 0 0 1 808.75 -209.42 Q792 -180 756 -180H204Q168 -180 151.25 -209.42 A380 380 0 0 1 121.8 -526.85 A30 30 0 0 1 178.35 -506.82 A320 320 0 0 0 202.87 -240H757.13 A320 320 0 0 0 236.67 -607.82 A30 30 0 0 1 191.05 -646.79 Z\"/></svg>",
  "flask": "<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24\" viewBox=\"0 -960 960 960\" width=\"24\"><path d=\"M200-120q-51 0-72.5-45.5T138-250l222-270v-240h-40q-17 0-28.5-11.5T280-800q0-17 11.5-28.5T320-840h320q17 0 28.5 11.5T680-800q0 17-11.5 28.5T640-760h-40v240l222 270q32 39 10.5 84.5T760-120H200Zm0-80h560L520-492v-268h-80v268L200-200Zm280-280Z\"/></svg>",
  "noise": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"36\" height=\"36\" viewBox=\"0 0 36 36\" fill=\"currentColor\"><rect x=\"3\" y=\"14\" width=\"3\" height=\"8\" rx=\"1.5\"/><rect x=\"7.5\" y=\"7\" width=\"3\" height=\"22\" rx=\"1.5\"/><rect x=\"12\" y=\"1\" width=\"3\" height=\"34\" rx=\"1.5\"/><rect x=\"16.5\" y=\"11\" width=\"3\" height=\"14\" rx=\"1.5\"/><rect x=\"21\" y=\"4\" width=\"3\" height=\"28\" rx=\"1.5\"/><rect x=\"25.5\" y=\"9\" width=\"3\" height=\"18\" rx=\"1.5\"/><rect x=\"30\" y=\"14\" width=\"3\" height=\"8\" rx=\"1.5\"/></svg>"
};
Object.keys(metricIcons).forEach(name=>{paths[name]=''});
// ENVIRONMENT_RATING_ICONS_END
function settingIcon(title, target='') {
 if(target==='automation')return 'automation';
 if(target==='matter/services')return '';
 if(title==='Wi-Fi')return 'wifi';
 const exact = {
  'rating/thermal':'thermometer','rating/humidity':'droplet','rating/pm':'particles',
  'rating/voc':'speed','rating/co2':'wind','rating/hcho':'flask','rating/noise':'noise',
  'system/update':'update','system/reset':'reset','system/about':'system',
  'region/time':'calendar','region/city':'location','apps/mijia':'home',
  'display/saver':'display','display/off':'power','sensor/compensation':'sliders',
  'sensor/pm':'particles','sensor/co2':'wind','sensor/manual':'wind',
  'sound/alarms':'alarm'
 };
 if (target.startsWith('alarm:')) return 'alarm';
 if (exact[target]) return exact[target];
 if (paths[target]) return target;
 if (/日期/.test(title)) return 'calendar';
 if (/时间|时段|定时|开始|结束|时制/.test(title)) return 'clock';
 if (/亮度/.test(title)) return 'brightness';
 if (/电量/.test(title)) return 'battery';
 if (/息屏/.test(title)) return 'moon';
 if (/温度/.test(title)) return 'thermometer';
 if (/湿度/.test(title)) return 'droplet';
 if (/PM|颗粒/.test(title)) return 'particles';
 if (/甲醛/.test(title)) return 'flask';
 if (/噪音/.test(title)) return 'noise';
 if (/音量/.test(title)) return 'volume';
 if (/校准|CO₂/.test(title)) return 'wind';
 if (/所在地|定位/.test(title)) return 'location';
 if (target.startsWith('wifi/') || target.startsWith('network:')) return 'wifi';
 return 'sliders';
}
const icon=n=>n==='wifi'?'<img style="width:3.61cqw;height:3.61cqw" alt="" src="assets/icons/wifi-high.svg?v=f7">':metricIcons[n]?metricIcons[n].replace('<svg ','<svg class="settings-metric-icon" aria-hidden="true" focusable="false" '):n==='apps'?'<img class="qingping-brand-icon" src="assets/branding/qingping-q.svg" alt="" aria-hidden="true">':n==='matter'?'<img class="matter-brand-icon" src="assets/icons/matter.png" alt="" aria-hidden="true">':`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]||paths.system}"/></svg>`;
const pairingLifetimeMs=5*60*1000;
let qingpingPairCode='',qingpingExpires=0;
function newQingpingCode(){const value=new Uint32Array(1);crypto.getRandomValues(value);qingpingPairCode=String(value[0]%10000).padStart(4,'0');qingpingExpires=Date.now()+pairingLifetimeMs}
// Demo only. Both forms use the same test payload (user-intent flow).
const matterDemoServices=['Apple 家庭','Google Home','Amazon Alexa','Home Assistant'];
const matterDemoCode='749701123365521327694';
function matterPairing(){
 // Matter Brand Guidelines, Primary Setup Code: 4-3-4 / 4-3-2-1.
 const [,a,b,c,d,e,f,g]=matterDemoCode.match(/^(\d{4})(\d{3})(\d{4})(\d{4})(\d{3})(\d{2})(\d)$/);
 const rows=[[a,b,c],[d,e,f,g]];
 return `<section class="matter-pairing">
  <div class="matter-pairing-layout">
   <div class="matter-credentials">
    <img class="matter-pairing-qr" src="assets/pairing/matter-demo.svg?v=21" alt="Matter 配对二维码（演示）">
    <div class="matter-manual-code" role="img" aria-label="Matter 配对码 ${rows.flat().join(' ')}">${rows.map(parts=>'<div>'+parts.map(group=>'<span>'+group+'</span>').join('<i aria-hidden="true">-</i>')+'</div>').join('')}</div>
   </div>
   <div class="matter-pairing-guide">
    <div><h3><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 11V7a3 3 0 0 1 3-3h4m10 0h4a3 3 0 0 1 3 3v4m0 10v4a3 3 0 0 1-3 3h-4m-10 0H7a3 3 0 0 1-3-3v-4M3 16h26"/></svg>扫码配对</h3>
    <p>打开支持 Matter 的 App<br>选择「添加设备」<br>扫描左侧二维码</p></div>
    <div><h3><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="6" width="28" height="20" rx="4"/><path d="M8 12h.2m5.2 0h.2m5.2 0h.2m5.2 0h.2M8 16h.2m5.2 0h.2m5.2 0h.2m5.2 0h.2M11 21h10"/></svg>手动配对</h3><p>输入左侧的 21 位配对码</p></div>
   </div>
  </div>
 </section>`;
}
const automationCopy = {
 '简体中文': {
  lang: 'zh-Hans',
  next: '下一步',
  code: '验证码',
  instruction: '在设备品牌或平台的 App 中输入以下验证码。',
  intro: '青萍空气检测仪可与兼容设备联动：PM2.5 偏高时自动开启空气净化器，空气干燥时自动开启加湿器。',
  contact: '欢迎设备厂商和平台接入青萍开放 API。合作事宜请联系'
 },
 '繁體中文': {
  lang: 'zh-Hant',
  next: '下一步',
  code: '驗證碼',
  instruction: '在裝置品牌或平台的 App 中輸入以下驗證碼。',
  intro: '青萍空氣檢測儀可與相容裝置連動：PM2.5 偏高時自動開啟空氣清淨機，空氣乾燥時自動開啟加濕器。',
  contact: '歡迎裝置廠商與平台串接青萍開放 API。合作洽詢請來信至'
 },
 'English': {
  lang: 'en',
  next: 'Next',
  code: 'Verification code',
  instruction: 'Enter the code below in the app for your device or platform.',
  intro: 'Connect compatible devices to your Qingping Air Monitor. Your purifier can turn on when PM2.5 is high, and your humidifier when the air is dry.',
  contact: 'We welcome device makers and platforms interested in the Qingping open API. Get in touch at'
 },
 '日本語': {
  lang: 'ja',
  next: '次へ',
  code: '認証コード',
  instruction: '機器メーカーまたはプラットフォームのアプリで、以下の認証コードを入力してください。',
  intro: '青萍の空気モニターと対応機器を連携すると、PM2.5の濃度が高いときは空気清浄機を、空気が乾燥したときは加湿器を自動で運転できます。',
  contact: '機器メーカーやプラットフォーム事業者の皆さま、青萍の公開 API との連携については、こちらまでお気軽にご連絡ください。'
 },
 'Deutsch': {
  lang: 'de',
  next: 'Weiter',
  code: 'Bestätigungscode',
  instruction: 'Geben Sie den folgenden Code in der App Ihres Geräteherstellers oder Ihrer Plattform ein.',
  intro: 'Verbinden Sie kompatible Geräte mit Ihrem Qingping Air Monitor. Bei hohen PM2,5-Werten kann der Luftreiniger automatisch starten, bei trockener Luft der Luftbefeuchter.',
  contact: 'Gerätehersteller und Plattformanbieter sind herzlich eingeladen, die offene API von Qingping zu nutzen. Für eine Zusammenarbeit schreiben Sie uns an'
 },
 'Русский': {
  lang: 'ru',
  next: 'Далее',
  code: 'Код подтверждения',
  instruction: 'Введите код ниже в приложении производителя устройства или платформы.',
  intro: 'Подключите совместимые устройства к монитору воздуха Qingping. При высоком уровне PM2.5 может автоматически включаться очиститель воздуха, а при сухом воздухе — увлажнитель.',
  contact: 'Приглашаем производителей устройств и разработчиков платформ подключиться к открытому API Qingping. По вопросам сотрудничества пишите на'
 }
};
function pairingDigits(code,label){
 return `<div class="qingping-code" aria-label="${label} ${code.split('').join(' ')}">${code.split('').map(d=>`<span>${d}</span>`).join('')}</div>`;
}
function pairingPage({instruction, code, label, expires, lang='zh-Hans', expiryLabel=label}){
 return `<div class="pairing-layout" lang="${lang}">
  <p class="pairing-instruction">${instruction}</p>
  <div class="qingping-pairing pairing-card" data-expires="${expires}" data-code-label="${expiryLabel}">
   ${pairingDigits(code,label)}
   <p class="qingping-code-hint" data-code-time></p>
  </div>
 </div>`;
}
function qingpingPairing(){
 if(!qingpingPairCode)newQingpingCode();
 return pairingPage({instruction:'在青萍 App 中添加设备，输入以下配对码。',code:qingpingPairCode,label:'配对码',expires:qingpingExpires});
}
paths.automation='M2 11 11.5 3l4.2 3.6M4.5 9.2v10.3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4M10 20v-6h3.5v6M19 3.5c.4 3.6 1.4 4.6 4 5-2.6.5-3.6 1.5-4 5-.4-3.5-1.4-4.5-4-5 2.6-.4 3.6-1.4 4-5z';
paths.ai='M10 5C11.2 10.7 12.3 11.8 18 13C12.3 14.2 11.2 15.3 10 21C8.8 15.3 7.7 14.2 2 13C7.7 11.8 8.8 10.7 10 5ZM19 2v6M16 5h6';
const groups=[['rating','环境评级标准','CO₂、PM2.5、甲醛等'],['wifi','Wi-Fi','网络连接与管理'],['apps','青萍','配对码连接'],['matter','Matter','连接智能家居平台'],['apps/mijia','米家','米家设备绑定'],['sensor','传感器与读数','校准与读数补偿'],['ai','AI 洞察','AI 引擎与服务'],['automation','智能联动','联动净化器、新风机等设备'],['display','显示与屏幕','亮度、屏保与自动息屏'],['sound','声音与闹钟','音量与闹钟管理'],['alert','超限提醒','超限规则与免打扰'],['language-units','语言与单位','语言、温度与甲醛单位'],['region','时间与地区','日期时间与所在地'],['developer','开发者配置','私有 MQTT 与数据上报'],['system','系统与设备','更新、设备信息与重置']];
const defaults={wifi:true,network:'',autoBrightness:true,brightness:70,batteryPercent:false,clock24:true,autoTime:true,co2Auto:true,pmOff:false,night:false,dnd:false,alarmVolume:60,alertVolume:40,tempUnit:'°C',hchoUnit:'mg/m³',language:'简体中文',city:'北京市 · 朝阳区',timezone:'中国标准时间（北京）',date:'2026-11-13',time:'10:30',screenSaver:'指针时钟',screenSaverStart:'5 分钟',powerOff:'30 分钟',batteryOff:'5 分钟',nightFrom:'23:00',nightTo:'07:00',dndFrom:'23:00',dndTo:'07:00',pmFrom:'00:00',pmTo:'06:00',humidityStandard:0,pmStandard:0,hchoStandard:0,alarms:[],rules:[],compensations:{}};
let aiReturn=false;
let state;try{state={...defaults,...JSON.parse(localStorage.getItem('snow2-settings-demo')||'{}')}}catch{state={...defaults}}let path=[];let selectedNetwork='';let manualNetwork={ssid:'',security:'WPA2/WPA3'};let toast='';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const alarmIndicator=document.createElement('span');
alarmIndicator.className='status-alarm';
alarmIndicator.setAttribute('role','img');
alarmIndicator.setAttribute('aria-label','已设置闹钟');
alarmIndicator.innerHTML=icon('alarm');
document.querySelector('.status .clock').after(alarmIndicator);
function syncAlarmIndicator(){
 alarmIndicator.hidden=!state.alarms.some(alarm=>alarm.enabled!==false);
}
syncAlarmIndicator();
function save(){
 localStorage.setItem('snow2-settings-demo',JSON.stringify(state));
 syncAlarmIndicator();
}
if(state.language==='中文（简体）'){state.language='简体中文';save()}
if(state.language==='中文（繁體）'){state.language='繁體中文';save()}
if(state.hchoUnit==='ppm'){state.hchoUnit='mg/m³';save()}
if(state.screenSaver==='翻页时钟 · 带读数'){state.screenSaver='翻页时钟';save()}
const saverStyles=['指针时钟','翻页时钟'];
if(!saverStyles.includes(state.screenSaver)){state.screenSaver=defaults.screenSaver;save()}
function row(title,value='',target='',subtitle='',ico=''){ico=ico||settingIcon(title,target);return `<button type="button" class="settings-row" ${target?`data-go="${target}"`:''}>${ico?`<span class="settings-icon">${icon(ico)}</span>`:''}<span class="settings-row-copy"><span class="settings-row-title">${title}</span>${subtitle?`<span class="settings-subtitle">${subtitle}</span>`:''}</span>${value?`<span class="settings-value">${esc(value)}</span>`:''}${icon('chevron').replace('<svg ','<svg class="settings-chevron" ')}</button>`}
function toggle(title,key,subtitle=''){return `<button type="button" class="settings-row" role="switch" aria-checked="${!!state[key]}" data-toggle="${key}"><span class="settings-icon">${icon(settingIcon(title))}</span><span class="settings-row-copy"><span class="settings-row-title">${title}</span>${subtitle?`<span class="settings-subtitle">${subtitle}</span>`:''}</span><span class="settings-switch" aria-hidden="true"></span></button>`}
function choices(key,options){return `<div role="radiogroup" aria-label="选择设置">${options.map((o,i)=>{let obj=typeof o==='string'?{title:o}:o;const val=typeof state[key]==='number'?(obj.value??i):obj.title;return `<button class="settings-choice rating-choice" type="button" role="radio" aria-checked="${key==='fixedRating'||state[key]===val}" data-choice="${key}" data-value="${esc(val)}"><span class="settings-radio" aria-hidden="true"></span><span class="settings-row-copy"><span class="settings-row-title">${obj.title}</span>${obj.sub?`<span class="settings-subtitle">${obj.sub}</span>`:''}</span></button>`}).join('')}</div>`}
function checkedOptions(title,key,options){return `<section class="settings-check-section" role="radiogroup" aria-label="${title}">${section(title)}<div class="settings-check-options">${options.map(value=>`<button type="button" class="settings-check-option" role="radio" aria-checked="${state[key]===value}" data-choice="${key}" data-value="${esc(value)}"><span>${value}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button>`).join('')}</div></section>`}
const note=t=>`<p class="settings-note">${t}</p>`;const action=(text,id,secondary=false)=>`<button type="button" class="settings-action ${secondary?'secondary':''}" data-action="${id}">${text}</button>`;
const input=(label,key,type='text',val=state[key]??'')=>type==='date'?snowTimePicker.renderDate(label,key,val):type==='time'?snowTimePicker.render(label,key,val):`<label>${label}<input class="settings-input" type="${type}" name="${key}" value="${esc(val)}" required></label>`;
const rowGroup=(label,...rows)=>(label?section(label):'')+`<div class="settings-group settings-row-group">${rows.join('')}</div>`;
function removalGroup(action,title){
 return rowGroup('',`<button type="button" class="settings-row removal-row" data-action="${action}"><span class="settings-row-title">${title}</span></button>`);
}
function aboutGroup(entries){
 return `<dl class="settings-group device-about">${entries.map(([label,value])=>`<div class="device-about-row"><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}
const section=t=>`<div class="settings-section-label">${t}</div>`;
function range(title,key){return `<div class="settings-range-label"><span>${title}</span><span data-range-value="${key}">${state[key]}%</span></div><input class="settings-range" style="--range-progress:${state[key]}%" aria-label="${title}" type="range" min="0" max="100" step="10" value="${state[key]}" data-range="${key}">`}
const pmOptions=[
 {title:'欧洲 EEA 空气质量指数',sub:'欧洲环境署 · 默认'},
 {title:'HJ 633—2026',sub:'中国环境空气质量指数'},
 {title:'美国 EPA AQI',sub:'美国环境保护署'}
];
const humidityOptions=[
 {value:1,title:'美国 EPA 湿度指南',sub:'适宜范围 30%–50%RH'},
 {value:0,title:'德国 UBA 湿度指南',sub:'适宜范围 40%–60%RH · 默认'}
];
const hchoOptions=[
 {title:'WHO 2010 室内空气质量指南',sub:'30 分钟均值 · 默认'},
 {title:'GB/T 18883—2022',sub:'室内空气质量标准 · 60 分钟均值'},
 {title:'加州 OEHHA 2008',sub:'急性参考暴露水平 · 60 分钟均值'}
];
function legend(names,limits,colors){return `<div class="settings-detail-card">${names.map((n,i)=>`<div class="settings-legend-row"><span><i style="background:${colors[i]}"></i>${n}</span><span>${limits[i]}</span></div>`).join('')}</div>`}
function noiseScene(){
 const now=new Date();
 let hour=now.getHours();
 if(!state.autoTime){
  const [h,m]=state.time.split(':').map(Number);
  const elapsed=state.timeSetAt?Math.max(0,now.getTime()-state.timeSetAt):0;
  hour=Math.floor((h*60+m+elapsed/60000)/60)%24;
 }
 return hour>=22||hour<6?'睡眠':'住宅';
}
function refreshNoise(){
 if(grading.noise.scene===noiseScene())return;
 syncRatings();
 if(path.at(-1)==='rating/noise')renderSettings();
 window.dispatchEvent(new Event('snow-noise-change'));
}
function syncRatings(){
 const scene=noiseScene();
 const noiseLimits=scene==='睡眠'?[30,40,50]:[35,45,55];
 Object.assign(grading.noise,{scene,edges:noiseLimits,index:v=>band(v,noiseLimits),standard:'WHO 社区噪声指南'});
 const i=state.pmStandard;
 const edges=[
   [[5,15,50,90,140],[15,45,120,195,270]],
   [[35,60,115,150,250],[50,120,250,350,420]],
   [[9,35.4,55.4,125.4,225.4],[54,154,254,354,424]]
 ][i];
 ['pm25','pm10'].forEach((id,j)=>{
   const precision=j===0?10:1;
   const concentration=v=>i===1?roundEven(v):i===2?Math.trunc(v*precision)/precision:v;
   Object.assign(grading[id],{
     concentration,edges:edges[j],standard:['欧洲 EEA','中国 HJ 633—2026','美国 EPA AQI'][i],
     index:v=>!Number.isFinite(v)||v<0?-1:band(concentration(v),edges[j]),
     period:['上一小时','上一小时','NowCast'][i],dayHours:i===1?20:18
   });
 });
 const h=state.hchoStandard;
 const limits=[[.025,.05,.1,.2,.5],[.02,.04,.08,.16,.4],[.01375,.0275,.055,.11,.275]][h];
 Object.assign(grading.hcho,{edges:limits,index:v=>band(v,limits),minutes:h===0?30:60,
   standard:['WHO 2010','GB/T 18883—2022','加州 OEHHA 2008'][h]});
 const epa=state.humidityStandard===1;
 Object.assign(grading.humidity,{
   index:v=>epa?(v<30?0:v<=50?1:v<60?2:3):(v<40?0:v<=60?1:2),
   names:epa?['偏干','适宜','略湿','偏湿']:['偏干','适宜','偏湿'],
   colors:epa?['#D97706','#16A34A','#0284C7','#1D4ED8']:['#D97706','#16A34A','#1D4ED8'],
   standard:epa?'美国 EPA 湿度指南':'德国 UBA 湿度指南'
 });
 metrics.forEach(m=>applyGrade(m,grading[m.id]));
 outdoorMetrics.forEach(m=>applyGrade(m,outdoorGrades[m.id]));
 render();renderOutdoor();
}

const alarmRingtones=['活泼钢琴','故事钢琴','异域吉他','滴滴声','布谷鸟','数码铃声','数码铃声2','电话铃声'];
let editingAlarm=null;
let alarmDraft={time:'07:00',repeat:'不重复',ring:'活泼钢琴',snooze:true};
function alarmChoices(key,options){
 return `<div role="radiogroup" aria-label="${key==='repeat'?'闹钟重复':'闹钟铃声'}">${options.map(value=>`<button type="button" class="settings-choice rating-choice" role="radio" aria-checked="${alarmDraft[key]===value}" data-alarm-choice="${key}" data-value="${value}"><span class="settings-row-copy"><span class="settings-row-title">${value}</span></span></button>`).join('')}</div>`;
}
const thresholdRanges={
 temperature:{min:-10,max:50,step:0.5},humidity:{min:0,max:100,step:1},
 co2:{min:400,max:5000,step:50},pm25:{min:0,max:500,step:1},
 pm10:{min:0,max:500,step:1},noise:{min:20,max:120,step:1}
};
let editingRule=null;
function readRule(rule){
 if(typeof rule==='object')return {...rule};
 const match=String(rule).match(/^(.*?)\s+([<>])\s+(-?[\d.]+)/);
 const metric=metrics.find(m=>m.name===(match?match[1]:''))||metrics[0];
 return {metric:metric.id,direction:match&&match[2]==='<'?'低于':'高于',threshold:match?match[3]:String(metric.value)};
}
function ruleSummary(rule){
 if(typeof rule==='string')return rule;
 const metric=metrics.find(m=>m.id===rule.metric);
 return metric.name+' '+(rule.direction==='高于'?'>':'<')+' '+rule.threshold+' '+metric.unit;
}
let ruleDraft={metric:metrics[0].id,direction:'高于',threshold:''};
let compensationMetric=metrics[0].id;
let compensationDrafts={};
const compensationRanges={
 temperature:{max:10,step:0.1},humidity:{max:30,step:1},co2:{max:1000,step:10},
 pm25:{max:100,step:1},pm10:{max:100,step:1},hcho:{max:0.1,step:0.001},noise:{max:30,step:1}
};
function compensationEditor(metric){
 compensationMetric=metric.id;
 const saved=state.compensations[metric.id]||'';
 const match=saved.match(/^([+−-])([\d.]+)\s+(.+)$/);
 const draft=compensationDrafts[metric.id];
 const direction=draft?draft.direction:(match&&match[1]!=='+'?'减':'加');
 const amount=draft?Number(draft.amount):(match?Number(match[2]):0);
 const unit=draft?draft.unit:(match?match[3]:metric.unit);
 const limits=compensationRanges[metric.id];
 const maximum=Math.max(limits.max,amount);
 // Preserve the precision of compensation values saved by earlier versions.
 const decimals=match?(match[2].split('.')[1]||'').length:0;
 const step=decimals?Math.min(limits.step,10**-decimals):limits.step;
 return `<form id="settings-comp-form" class="settings-form rule-form" data-form="comp" data-key="${metric.id}">
 <div class="settings-group settings-row-group">${row('指标',metric.name,'sensor/compensation-metric','','sensor')}</div>
 <fieldset class="rule-direction"><legend>补偿方式</legend><div class="rule-segments">${['加','减'].map(sign=>`<label><input type="radio" name="sign" value="${sign}" ${direction===sign?'checked':''}><span>${sign}</span></label>`).join('')}</div></fieldset>
 <div class="rule-threshold"><div class="settings-range-label"><span>补偿量</span><span><output data-comp-value for="comp-amount">${amount}</output> <span>${unit}</span></span></div>
 <input id="comp-amount" class="settings-range" type="range" name="amount" aria-label="补偿量" aria-valuetext="${amount} ${unit}" min="0" max="${maximum}" step="${step}" value="${amount}" data-comp-slider style="--range-progress:${amount/maximum*100}%">
 <div class="rule-threshold-limits"><span>0 ${unit}</span><span>${maximum} ${unit}</span></div></div>
 <input type="hidden" name="unit" value="${unit}">
 ${saved?removalGroup('clear-comp','清除补偿'):''}
 </form>`;
}
let developerMqtt={host:'',port:'1883',clientId:'',username:'',password:'',tls:false};
let calibrationStatus='idle';
let calibrationDeadline=0;
let calibrationTimer;
function calibrationRemaining(){return Math.max(0,Math.ceil((calibrationDeadline-Date.now())/1000))}
function updateCalibration(){
 const remaining=calibrationRemaining();
 if(calibrationStatus==='running'&&remaining===0){calibrationStatus='done';clearInterval(calibrationTimer);if(['sensor/manual','sensor/co2'].includes(path.at(-1)))renderSettings();return}
 root.querySelectorAll('[data-calibration-time]').forEach(node=>node.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0'));
 
}
function startCalibration(){
 calibrationStatus='running';calibrationDeadline=Date.now()+300000;
 clearInterval(calibrationTimer);calibrationTimer=setInterval(updateCalibration,1000);renderSettings();
}
function calibrationPage(){
 const precautions='<div class="calibration-precautions"><h3>注意事项</h3><ul><li>将设备置于打开的窗户旁边，或户外。</li><li>请避免面向设备呼吸。</li></ul></div>';
 if(calibrationStatus==='done')return '<div class="calibration-result"><span class="calibration-success" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg></span><h3>校准完成</h3></div>';
 if(calibrationStatus==='running')return '<div class="calibration-running"><div class="calibration-eyebrow">正在校准 CO₂ 传感器</div><div class="calibration-countdown" data-calibration-time aria-label="预计剩余时间">05:00</div><p>预计剩余时间</p></div>'+precautions+note('校准期间可返回其他页面，校准会继续进行。');
 return '<div class="calibration-intro">如果 CO₂ 读数异常，可以进行手动校准。<br>校准预计需要 <strong>5 分钟</strong>。</div>'+precautions+'<button type="button" class="settings-row" data-action="calibrate"><span class="settings-icon">'+icon('wind')+'</span><span class="settings-row-copy"><span class="settings-row-title">校准 CO₂ 传感器</span></span>'+icon('chevron').replace('<svg ','<svg class="settings-chevron" ')+'</button>';
}
// Firmware preview only. No device writes, network request or persistent version change.
const firmware={current:'1.2.0',release:'1.2.1',phase:'available',progress:0};
const firmwareLabels={available:'有新版本',downloading:'正在下载',verifying:'正在校验',ready:'等待安装',installing:'正在安装',restarting:'正在重启',complete:'更新完成',latest:'已是最新',checking:'正在检查'};
const updateSymbol='<svg class="update-symbol" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 17V7m-4 4 4-4 4 4"/></svg>';
const statusUpdate=document.createElement('button');
statusUpdate.type='button';
statusUpdate.className='status-update';
statusUpdate.hidden=true;
statusUpdate.innerHTML=updateSymbol+'<span></span>';
document.querySelector('.status').append(statusUpdate);
let updateOrigin=null;
statusUpdate.onclick=()=>{
 updateOrigin=currentPage;
 path=['system/update'];
 setPage('settings');
 root.querySelector('[data-back]')?.focus({preventScroll:true});
};
function syncStatusUpdate(){
 const {phase,progress}=firmware;
 const label={available:'有更新',downloading:progress+'%',verifying:'校验中',ready:'待安装'}[phase];
 statusUpdate.hidden=!root.hidden||!label;
 if(statusUpdate.hidden)return;
 statusUpdate.dataset.phase=phase;
 statusUpdate.querySelector('span').textContent=label;
 statusUpdate.setAttribute('aria-label','系统更新，'+firmwareLabels[phase]+(phase==='downloading'?' '+label:''));
}
syncStatusUpdate();
function syncFirmwareNotice(){
 syncStatusUpdate();
 const {phase,current}=firmware;
 const pending=phase==='available'||phase==='ready';
 const label=firmwareLabels[phase];
 const entry=root.querySelector('.settings-home-content [data-go="system"]');
 if(entry){
   const shortcut=root.querySelector('.firmware-shortcut');
   shortcut.hidden=!pending;
   shortcut.querySelector('span').textContent=phase==='ready'?'系统更新等待安装':'系统有新版本';
   entry.classList.toggle('has-update',pending);
   if(pending)entry.setAttribute('aria-label','系统与设备，'+label);
   else entry.removeAttribute('aria-label');
 }
 const value=root.querySelector('[data-go="system/update"] .settings-value');
 if(!value)return;
 value.textContent='v'+current;
 if(pending){
   const badge=document.createElement('span');
   badge.className='firmware-notice';
   badge.textContent=label;
   value.append(badge);
 }else value.append(' · '+label);
}
function firmwareProcess(){
 const {phase,release,progress}=firmware;
 if(phase==='restarting')return `<section class="firmware-full reboot" role="status" aria-label="正在重启">${powerArtwork(true)}</section>`;
 if(phase==='installing'||phase==='complete'){
   const done=phase==='complete';
   return `<section class="firmware-full ${done?'done':''}">
    <div class="install-ring" ${done?'aria-hidden="true"':`role="progressbar" aria-label="安装进度" aria-valuenow="${progress}"`}>
     <svg viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="141" opacity=".18"/>
      <circle class="install-arc" cx="150" cy="150" r="141" transform="rotate(-90 150 150)" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="${100-progress}"/>
      ${done?'<path d="M92 150l40 40 78-83"/>':''}
     </svg>
     ${done?'':`<div class="install-value"><strong>${progress}</strong><span>%</span></div>`}
    </div>
    <h3 role="status">${done?'安装完成':'正在安装'} <span>v${release}</span></h3>
    <p>${done?'系统已更新至最新版本':'请勿断电，安装完成后将自动重启'}</p>
   </section>`;
 }
 const ready=phase==='ready',verify=phase==='verifying';
 return `<section class="firmware-view firmware-download">
  <div class="firmware-transfer">
   <h3 role="status">${ready?'已准备好安装':verify?'正在校验更新包':'正在下载更新包'}</h3>
   <div class="transfer-meta">v${release} <b>${verify?'':progress+'%'}</b></div>
   <div class="transfer-track ${verify?'verifying':''}" role="progressbar" aria-label="更新包" ${verify?'':`aria-valuenow="${progress}"`}><i style="width:${progress}%"></i></div>
   <p>${ready?'安装完成后，设备将自动重启。':firmware.deferred?'校验通过后，请轻触“立即安装”。':'校验通过后将自动安装。返回可暂缓安装。'}</p>
  </div>
  ${ready?'<button class="firmware-action" data-action="install-update">立即安装</button>':''}
 </section>`;
}
function firmwarePage(){
 const {phase,current,release}=firmware;
 if(!['available','latest','checking'].includes(phase))return firmwareProcess();
 const available=phase==='available',latest=phase==='latest';
 const heading={available:'发现新版本',latest:'已是最新版本',checking:'正在检查更新'}[phase];
 const glyph=latest?'M30 50l13 13 27-28':available?'M50 72V29m-19 19 19-19 19 19':'';
 const ring=phase==='checking'?27:100;
 const version=available?'v'+current+'<span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 12h18m-6-6 6 6-6 6"/></svg></span><b>v'+release+'</b>':'v'+current;
 const notes=['优化室内外读数的显示效果','更新环境评级标准和指标图标','提升 Wi-Fi 连接稳定性'];
 return `<section class="firmware-view is-${phase}">
  <div class="firmware-header">
   <div class="firmware-mark" aria-hidden="true">
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
     <circle cx="50" cy="50" r="44" opacity=".16"/>
     <circle cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="${ring} 100" transform="rotate(-90 50 50)"/>
     <path d="${glyph}"/>
    </svg>
   </div>
   <div><h3 role="status">${heading}</h3><div class="firmware-version">${version}</div></div>
  </div>
  ${phase==='checking'?`<p class="firmware-wait">正在获取最新版本信息…</p>`:
  `<div class="firmware-notes"><h4>${latest?'本次更新':'更新内容'}</h4><ul>${notes.map(note=>'<li>'+note+'</li>').join('')}</ul></div>`}
  ${available||latest?`<button class="firmware-action" data-action="${available?'install-update':'check-update'}">${available?'立即更新':'检查更新'}</button>`:''}
 </section>`;
}
function runFirmwarePreview(install){
 if(!['available','latest','ready'].includes(firmware.phase))return;
 const here=()=>path.at(-1)==='system/update'&&!root.hidden;
 const refresh=()=>{
   if(here())renderSettings();
   else syncFirmwareNotice();
 };
 const stage=(phase,progress=0)=>{
   Object.assign(firmware,{phase,progress});
   refresh();
 };
 function advance(phase,ms,finish){
   stage(phase);
   const timer=setInterval(()=>{
     const value=++firmware.progress;
     if(phase==='downloading'&&root.hidden)syncStatusUpdate();
     const track=root.querySelector('.transfer-track,.install-ring');
     if(track){
       track.setAttribute('aria-valuenow',value);
       if(phase==='installing'){
         track.querySelector('strong').textContent=value;
         track.querySelector('.install-arc').setAttribute('stroke-dashoffset',100-value);
       }else{
         track.querySelector('i').style.width=value+'%';
         root.querySelector('.transfer-meta b').textContent=value+'%';
       }
     }
     if(value===100){clearInterval(timer);setTimeout(finish,300)}
   },ms/100);
 }
 function startInstall(){
   if(!here()||firmware.deferred){stage('ready',100);return}
   advance('installing',6000,()=>{
     stage('restarting');
     setTimeout(()=>{
       firmware.current=firmware.release;
       stage('complete',100);
       setTimeout(()=>stage('latest'),2000);
     },1800);
   });
 }
 if(!install){
   stage('checking');
   setTimeout(()=>stage(firmware.current===firmware.release?'latest':'available'),1200);
   return;
 }
 firmware.deferred=false;
 if(firmware.phase==='ready'){startInstall();return}
 advance('downloading',3500,()=>{
   stage('verifying',100);
   setTimeout(startInstall,1600);
 });
}
function mqttForm(){
 const field=(title,name,value,placeholder,attrs='')=>`<label class="mqtt-field"><span>${title}</span>
  <input name="${name}" value="${esc(value)}" placeholder="${placeholder}" autocapitalize="off" spellcheck="false" ${attrs}></label>`;
 return `<form id="developer-mqtt-form" data-form="developer-mqtt" autocomplete="off">
  <div class="settings-group mqtt-group" role="group" aria-label="服务器连接">
   ${field('服务器地址','mqttHost',developerMqtt.host,'域名或 IP 地址','required pattern=".*\\S.*"')}
   ${field('端口','mqttPort',developerMqtt.port,'1–65535','type="number" inputmode="numeric" min="1" max="65535" required')}
   <label class="mqtt-field"><span>TLS 加密</span><input class="settings-switch" type="checkbox" role="switch" name="mqttTls" ${developerMqtt.tls?'checked':''}></label>
  </div>
  <div class="settings-group mqtt-group" role="group" aria-label="客户端与身份验证">
   ${field('客户端 ID','mqttClientId',developerMqtt.clientId,'选填')}
   ${field('用户名','mqttUsername',developerMqtt.username,'选填')}
   ${field('密码','mqttPassword',developerMqtt.password,'选填','type="password" autocomplete="new-password"')}
  </div>
 </form>`;
}
// Connection states are local simulations. No token, key or measurement leaves the preview.
const aiScenario=new URLSearchParams(location.search).get('ai-demo');
const aiEngines=[
 {name:'ChatGPT',provider:'OpenAI'},
 {name:'Gemini',provider:'Google'},
 {name:'Claude',provider:'Anthropic'},
 {name:'DeepSeek',provider:'深度求索'},
 {name:'豆包',provider:'字节跳动'}
];
const aiService={
 engine:aiEngines[0],pending:null,
 enabled:aiScenario!=='off'&&new URLSearchParams(location.search).get('settings-section')!=='ai/consent',
 fault:aiScenario==='offline'||aiScenario==='denied'?aiScenario:'',
 remaining:aiScenario==='limit'?0:28,
 limit:30,checking:false,checked:false
};
function aiStatus(){
 if(!aiService.enabled)return '未开启';
 if(aiService.checking)return '检测中';
 if(!state.wifi||aiService.fault==='offline')return '网络未连接';
 if(aiService.fault==='denied')return '授权失败';
 return '已连接';
}
function aiEngineList(){
 const options=aiEngines.map((engine,i)=>`
  <button type="button" class="settings-choice rating-choice" role="radio" aria-checked="${engine===aiService.engine}" data-ai="engine-${i}">
   <span class="settings-row-copy"><span class="settings-row-title">${engine.name}</span></span>
   <span class="settings-value">${engine.provider}</span>
  </button>`);
 return `<div class="ai-config"><div role="radiogroup" aria-label="选择 AI 引擎">${options.join('')}</div>
 <small>切换仅影响新报告，今日剩余额度不变。</small></div>`;
}
function aiSettingsBody(){
 const engine=aiService.engine;
 const status=aiStatus(),ready=status==='已连接';
 const tone=ready?'ready':aiService.enabled&&!aiService.checking?'warning':'';
 const remaining=aiService.remaining;
 const hint=!aiService.enabled?'开启后可根据室内外读数生成环境报告。':
  !ready?'请在连接诊断中查看网络和设备授权状态。':
  !remaining?'今日额度已用完，明天可继续分析。':`${productName}通过验证后直连 ${engine.provider}。`;
 return `<div class="ai-config">
  <div class="settings-group settings-row-group">
  <button type="button" class="settings-row ai-service-head" data-go="ai/engines">
   <span class="settings-row-title">AI 引擎</span><span class="settings-value">${engine.name}</span>
   <span class="ai-link-state ${tone}" role="status">${status} · 演示</span>
   ${icon('chevron').replace('<svg ','<svg class="settings-chevron" ')}
  </button>
   <button type="button" class="settings-row" role="switch" data-ai="toggle" aria-checked="${aiService.enabled}">
    <span class="settings-row-title">启用 AI 洞察</span><span class="settings-switch" aria-hidden="true"></span>
   </button>
  </div>
  <p>${hint}</p>
  ${aiService.enabled?`<div class="settings-group ai-allowance">
    <div>今日剩余次数<span><strong>${remaining}</strong> / ${aiService.limit} 次</span></div>
    <progress aria-label="今日剩余次数" value="${remaining}" max="${aiService.limit}"></progress>
    <small>每天 00:00 重置</small>
  </div>`:''}
  ${rowGroup('',aiService.enabled?row('连接诊断','','ai/check'):'',row('数据与隐私','','ai/privacy'))}

 </div>`;
}
function aiPrivacy(consent,switching=false){
 const engine=switching?aiService.pending:aiService.engine;
 return `<div class="ai-config ai-info">
  <h3>${switching?`切换到 ${engine.name}？`:`${engine.name} 会收到哪些数据？`}</h3>
  <p>${productName}将向 ${engine.provider} 发送温湿度、空气指标、噪音分贝、趋势和提醒线，不含录音。</p>
  <h3>如何连接？</h3>
  <p>青萍核验设备和额度后发放临时凭证。检测仪直连所选服务，青萍不转发读数。</p>
  <h3>如何停止？</h3>
  <p>关闭 AI 洞察后停止发送新的分析请求。本地监测、历史趋势和超限提醒仍可使用。</p>
  ${consent?'<button class="settings-action" data-ai="allow">'+(switching?'同意并切换':'同意并开启')+'</button>':''}
  <small>仅演示授权流程，不会实际发送数据</small>
 </div>`;
}
function aiDiagnostics(){
 const offline=!state.wifi||aiService.fault==='offline';
 const denied=aiService.fault==='denied';
 const message=aiService.checking?'正在检查连接…':offline?'网络未连接，请检查 Wi-Fi 后重试。':denied?'未取得临时凭证，请重新申请设备授权。':aiService.checked?'检测完成，连接正常。':'检测连接不会消耗分析次数。';
 const step=(name,ok,skip=false)=>`<div class="ai-step"><span>${name}</span><span class="${aiService.checking||skip?'':ok?'ready':'warning'}">${aiService.checking?'检测中':skip?'未检测':ok?'正常':'失败'}</span></div>`;
 return `<div class="ai-config">
  <div class="settings-group">${step('网络连接',!offline)}${step('青萍设备授权',!denied,offline)}${step(aiService.engine.name+' 直连',true,offline||denied)}</div>
  <p role="status">${message}</p>
  ${!state.wifi?rowGroup('',row('Wi-Fi 设置','','wifi')):`<button class="settings-action" data-ai="test" ${aiService.checking?'disabled':''}>${aiService.checking?'检测中…':offline?'重新连接':denied?'重新授权':'测试连接'}</button>`}
  <small>模拟检测 · 不会发送环境数据</small>
 </div>`;
}
function aiCommand(command){
 if(command.startsWith('engine-')){
  const next=aiEngines[Number(command.slice(7))];
  if(next!==aiService.engine&&aiService.enabled){
   aiService.pending=next;
   go('ai/switch');return;
  }
  aiService.engine=next;
  path.pop();renderSettings();return;
 }
 if(command==='allow'&&path.at(-1)==='ai/switch'){
  aiService.engine=aiService.pending;
  aiService.pending=null;
  aiService.checked=false;
  path.splice(-2);renderSettings();return;
 }
 if(command==='toggle'&&!aiService.enabled){go('ai/consent');return}
 if(command==='test'){
  if(aiService.checking)return;
  aiService.checking=true;
  renderSettings();
  setTimeout(()=>{
   aiService.checking=false;aiService.checked=true;aiService.fault='';
   if(!root.hidden&&['ai','ai/check'].includes(path.at(-1)))renderSettings();
  },1200);
  return;
 }
 if(command==='allow')path.pop();
 aiService.enabled=command==='allow';
 renderSettings();
}
window.snowAISettings={
 get enabled(){return aiService.enabled},
 get engine(){return aiService.engine.name},
 get co2Limit(){
  const limits=state.rules.map(readRule).filter(r=>r.metric==='co2'&&r.direction==='高于').map(r=>Number(r.threshold)).filter(n=>Number.isFinite(n)&&n>0);
  return limits.length?Math.min(...limits):800;
 },
 open(){aiReturn=currentPage==='ai';path=['ai'];setPage('settings')}
};
function getContent(key){let title='',body='';switch(key){
case 'overview': {
 title='设置';
 const connections=[['wifi','Wi-Fi'],['matter','Matter'],['apps','青萍'],['apps/mijia','米家']];
 const artwork={wifi:'wifi-high','apps/mijia':'mijia'};
 const buttons=connections.map(([target,name])=>{
  const mark=artwork[target]?`<img class="connection-entry-icon" alt="" src="assets/icons/${artwork[target]}.svg${target==='wifi'?'?v=f7':'?v=mono'}">`:icon(target);
  return `<button type="button" class="simple-connection-entry" data-go="${target}"><span class="simple-connection-circle">${mark}</span><span>${name}</span></button>`;
 }).join('');
 const entries=groups.filter(([key])=>!connections.some(([target])=>target===key));
 body=`<div class="simple-connection-menu">${buttons}
   <button type="button" class="firmware-shortcut" data-go="system/update" hidden>
    ${updateSymbol}
    <span></span>
    <svg class="update-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>
   </button>
 </div>`+entries.map(([id,name,sub])=>row(name,'',id,sub).replace(/<svg class="settings-chevron"[\s\S]*?<\/svg>/,'')).join('');
 break;
}
case 'automation': {
 const copy=automationCopy[state.language] || automationCopy['简体中文'];
 title='智能联动';
 body=`<div class="automation-layout" lang="${copy.lang}">
  <p class="automation-intro">${copy.intro}</p>
  <button type="button" class="settings-action" data-go="automation/code">${copy.next}</button>
  <p class="automation-contact">${copy.contact} <a href="mailto:business@qingping.ai">business@qingping.ai</a></p>
 </div>`;
 break;
}
case 'automation/code': {
 const copy=automationCopy[state.language] || automationCopy['简体中文'];
 title=copy.code;
 if(!linkExpires)issueLinkCode();
 body=pairingPage({instruction:copy.instruction,code:linkCode,label:copy.code,expires:linkExpires,lang:copy.lang,expiryLabel:'验证码'});
 break;
}
case 'ai':title='AI 洞察';body=aiSettingsBody();break;
case 'ai/engines':title='选择 AI 引擎';body=aiEngineList();break;
case 'ai/switch':title='确认数据共享';body=aiPrivacy(true,true);break;
case 'ai/check':title='连接诊断';body=aiDiagnostics();break;
case 'ai/privacy':case 'ai/consent':
 title=key==='ai/consent'?'开启 AI 洞察':'数据与隐私';body=aiPrivacy(key==='ai/consent');break;
case 'rating':
 title='环境评级标准';
 body=rowGroup('热舒适度',
   row('冷热感','PMV 七点标尺','rating/thermal'),
   row('相对湿度',state.humidityStandard===0?'德国 UBA':'美国 EPA','rating/humidity'))+
  rowGroup('空气质量',
   row('CO₂','德国 UBA 2008','rating/co2'),
   row('颗粒物',['欧洲 EEA','HJ 633—2026','美国 EPA AQI'][state.pmStandard],'rating/pm'),
   row('甲醛',['WHO 2010','GB/T 18883—2022','加州 OEHHA 2008'][state.hchoStandard],'rating/hcho'),
   row('VOC 指数','Sensirion VOC Index','rating/voc'))+
  rowGroup('声光环境',row('噪声','WHO 社区噪声指南','rating/noise'))+
   section('室外环境')+
   note('气温和相对湿度参考中国气象局及日本气象厅的分级。AQI 沿用发布方标准，紫外线指数参考 WHO 指南。');
 break;
case 'rating/voc':title='VOC 指数评级';body=choices('fixedRating',['Sensirion VOC Index'])+legend(grading.etvoc.names,['1–150','151–250','251–400','401–500'],grading.etvoc.colors)+note('100 代表过去约 24 小时的典型水平。青萍参考 Sensirion 技术资料划分四档，单独显示，不计入整体空气质量。');break;
case 'rating/pm':title='颗粒物评级';body=choices('pmStandard',pmOptions)+note('实时读数按当前浓度评级。时段评级按完整小时或自然日计算，美国 EPA 支持 NowCast。');if(state.pmStandard===0)body+=section('PM2.5 · μg/m³')+legend(aqNames,['0–5','>5–15','>15–50','>50–90','>90–140','>140'],aqColors)+section('PM10 · μg/m³')+legend(aqNames,['0–15','>15–45','>45–120','>120–195','>195–270','>270'],aqColors);break;
case 'rating/humidity':title='相对湿度评级';body=choices('humidityStandard',humidityOptions)+note('本设置为湿度提示的参考范围，不代表完整的建筑防霉判定。');break;
case 'rating/hcho':title='甲醛评级';body=choices('hchoStandard',hchoOptions)+note('时段内每分钟都需有效。六档为青萍产品提示。');break;
case 'rating/thermal':title='冷热感评级';body=choices('fixedRating',[{title:'PMV 七点标尺',sub:'ISO 7730:2025 / ASHRAE Standard 55'}])+'<div class="settings-detail-card"><h3>PMV 七点冷热感</h3>冷、凉、稍凉、中性、稍暖、暖、热。<br><br>计算需结合空气温度、辐射温度、相对湿度、风速、活动量和衣着。不能仅根据温度读数判断冷热感。</div>'+note('此项为固定说明。当前主页冷热感为演示状态。');break;
case 'rating/co2':title='CO₂ 评级';body=choices('fixedRating',['德国 UBA 2008 CO₂ 指导值'])+legend(['好','中等','差'],['<1000 ppm','1000–2000 ppm','>2000 ppm'],grading.co2.colors)+note('好时保持当前通风习惯。中等时建议适当增加通风，差时建议尽快加强通风。');break;
case 'rating/noise':{
 title='噪声评级';
 const {standard,scene,edges:[a,b,c],names,colors}=grading.noise;
 body=choices('fixedRating',[standard])+
  note('每天 06:00 自动切换至住宅，22:00 自动切换至睡眠。')+
  section('当前评级 · '+scene)+
  legend(names,[`≤${a} dB(A)`,`>${a}–${b} dB(A)`,`>${b}–${c} dB(A)`,`>${c} dB(A)`],colors)+
  note('瞬时声级仅供参考，正式评价需要对应时段的等效声级。');
 break;
}
case 'wifi':
 title='Wi-Fi';
 body=rowGroup('',toggle('Wi-Fi','wifi'));
 if(state.wifi){
  if(state.network)body+=rowGroup('当前网络',row(esc(state.network),'已连接','wifi/current','','wifi'));
  const networks=['Snow Studio','Qingping Guest','Home Network'].filter(n=>n!==state.network);
  body+=rowGroup('可用网络',
   ...networks.map(n=>row(n,'',`network:${n}`,n==='Qingping Guest'?'开放网络':'需要密码','wifi')),
   row('加入其他网络','','wifi/other'))+
   '<div class="settings-mac"><span>Wi-Fi MAC 地址</span><span aria-label="尚未获取本机 Wi-Fi MAC 地址">—</span></div>'+
   note('网络列表为交互演示，不会连接真实网络。');
 }
 break;
case 'wifi/current':title=state.network||'网络详情';body='<div class="settings-detail-card">连接状态：已连接<br>网络名称：'+esc(state.network)+'<br>此连接为本地演示状态。</div>'+action('删除网络','forget',true);break;
case 'wifi/join':title='加入网络 · <bdi>'+esc(selectedNetwork)+'</bdi>';body=wifiEntry();break;
case 'wifi/other':title='加入其他网络';body=`<form class="settings-form" data-form="other-wifi">${input('网络名称','ssid','text',manualNetwork.ssid)}<label>加密方式<select name="security" class="settings-select">${['WPA2/WPA3','WPA2','WPA3','WEP','None'].map(x=>`<option value="${x}" ${x===manualNetwork.security?'selected':''}>${x==='None'?'开放网络':x}</option>`).join('')}</select></label><div class="settings-actions"><button type="submit" class="settings-action">${manualNetwork.security==='None'?'加入':'下一步'}</button></div></form>`;break;
case 'matter':case 'matter/pairing':
 title='Matter';
 body=matterPairing()+row('已连接的服务',matterDemoServices.length+' 个','matter/services');
 break;
case 'matter/services':
 title='已连接的服务';
 body=matterDemoServices.length
  ? matterDemoServices.map(name=>`<div class="settings-row matter-service"><span class="settings-row-title">${esc(name)}</span><button type="button" class="matter-disconnect" data-disconnect="${esc(name)}" aria-label="断开 ${esc(name)}">断开</button></div>`).join('')
  : '<div class="settings-empty">尚未连接 Matter 服务</div>';break;
case 'apps':case 'apps/home':case 'apps/iot':title='青萍';body=qingpingPairing();break;
case 'apps/mijia':
 title='米家';
 body=`<section class="mijia-pairing">
  <figure><img src="assets/pairing/mijia-demo.svg" alt="米家配对二维码示例"><figcaption>演示码，无法绑定设备</figcaption></figure>
  <div class="mijia-guide">
   <h3>扫码绑定</h3>
   <ol><li>打开米家 App</li><li>选择“扫一扫”<br>扫描左侧二维码</li><li>按提示完成绑定</li></ol>
  </div>
 </section>`+row('无法扫码？','','apps/code');
 break;
case 'apps/code':
 title='扫码说明';
 body=`<section class="mijia-help">
  <h3>打开扫一扫</h3><p>在米家 App 中点“+”，选择“扫一扫”。</p>
  <h3>无法扫描二维码</h3><p>请确认米家 App 可以使用相机。避开屏幕反光，将二维码完整放入扫描区域。</p>
  <h3>扫码后无法绑定</h3><p>演示码无法绑定设备。使用真机时，请确认设备已联网，然后重新扫码。</p>
 </section>`+row('Wi-Fi 设置',state.wifi?state.network||'未连接':'已关闭','wifi');
 break;
case 'display':title='显示与屏幕';body=toggle('自动调节屏幕亮度','autoBrightness')+`<div class="${state.autoBrightness?'settings-disabled':''}">${range('亮度','brightness').replace('type="range"',`type="range" ${state.autoBrightness?'disabled':''}`)}</div>`+toggle('电量百分比','batteryPercent')+row('屏幕保护',state.screenSaver,'display/saver')+row('自动息屏','','display/off');break;
case 'display/brightness':title='屏幕亮度';body=toggle('自动调节亮度','autoBrightness')+`<div class="${state.autoBrightness?'settings-disabled':''}">${range('手动亮度','brightness')}</div>`;break;
case 'display/saver':title='屏幕保护';body=row('启动时间',state.screenSaverStart,'choose:screenSaverStart')+section('屏保样式')+choices('screenSaver',saverStyles);break;
case 'display/off':title='自动息屏';body=row('连接电源时',state.powerOff,'choose:powerOff')+row('使用电池时',state.batteryOff,'choose:batteryOff')+toggle('夜间息屏','night')+(state.night?row('开始时间',state.nightFrom,'edit:nightFrom')+row('结束时间',state.nightTo,'edit:nightTo'):'');break;
case 'sound':case 'sound/alarms':title='声音与闹钟';body=range('闹钟音量','alarmVolume')+section('闹钟')+(state.alarms.length?state.alarms.map((a,i)=>row(esc(a.time),a.repeat,'alarm:'+i)).join(''):'<div class="settings-empty">还没有闹钟</div>');break;
case 'sound/edit-alarm':title=editingAlarm===null?'添加闹钟':'编辑闹钟';body=`<form id="settings-alarm-form" class="settings-form alarm-form" data-form="alarm">
 ${input('时间','alarmTime','time',alarmDraft.time)}
 <input type="hidden" name="repeat" value="${alarmDraft.repeat}">
 <input type="hidden" name="ring" value="${alarmDraft.ring}">
 ${alarmDraft.snooze?'<input type="hidden" name="snooze" value="on">':''}
 <div class="settings-group settings-row-group">
 ${row('重复',alarmDraft.repeat,'sound/alarm-repeat','','calendar')}
 ${row('铃声',alarmDraft.ring,'sound/alarm-ring','','sound')}
 <button type="button" class="settings-row" role="switch" aria-checked="${alarmDraft.snooze}" data-alarm-toggle><span class="settings-icon">${icon('alarm')}</span><span class="settings-row-copy"><span class="settings-row-title">稍后提醒</span></span><span class="settings-switch" aria-hidden="true"></span></button>
 </div>
 ${editingAlarm===null?'':removalGroup('delete-alarm','删除闹钟')}
 </form>`;break;
case 'sound/alarm-repeat':title='重复';body=alarmChoices('repeat',['不重复','每天','工作日']);break;
case 'sound/alarm-ring':title='铃声';body=alarmChoices('ring',alarmRingtones);break;
case 'language-units':title='语言与单位';body=section('语言')+choices('language',['简体中文','繁體中文','English','日本語','Deutsch','Русский'])+section('温度单位')+choices('tempUnit',['°C','°F'])+section('甲醛单位')+choices('hchoUnit',['mg/m³','ppb']);break;
case 'sensor':title='传感器与读数';body=row('CO₂ 传感器校准',state.co2Auto?'自动校准已开启':'自动校准已关闭','sensor/co2')+row('PM 传感器定时关闭',state.pmOff?'已开启':'已关闭','sensor/pm')+row('读数补偿',Object.keys(state.compensations).length+' 项','sensor/compensation');break;
case 'sensor/co2':title='CO₂ 传感器校准';body=toggle('自动校准','co2Auto')+row('手动校准',calibrationStatus==='running'?'校准中':calibrationStatus==='done'?'已完成':'','sensor/manual','约 5 分钟');break;
case 'sensor/manual':title='手动校准';body=calibrationPage();break;
case 'sensor/compensation-metric':title='选择指标';body=`<div role="radiogroup" aria-label="补偿指标">${metrics.filter(m=>m.id!=='etvoc').map(m=>`<button type="button" class="settings-choice rating-choice" role="radio" aria-checked="${compensationMetric===m.id}" data-comp-metric="${m.id}"><span class="settings-icon">${icon(settingIcon(m.name))}</span><span class="settings-row-copy"><span class="settings-row-title">${m.name}</span></span></button>`).join('')}</div>`;break;
case 'sensor/compensation':title='读数补偿';body=metrics.filter(m=>state.compensations[m.id]!==undefined).map(m=>row(m.name,state.compensations[m.id],'comp:'+m.id)).join('')||'<div class="settings-empty">暂无读数补偿</div>';break;
case 'sensor/compensation-edit':title='添加读数补偿';body=compensationEditor(metrics.find(m=>m.id===compensationMetric));break;
case 'sensor/pm':title='PM 传感器定时关闭';body=toggle('定时关闭','pmOff')+(state.pmOff?row('开始时间',state.pmFrom,'edit:pmFrom')+row('结束时间',state.pmTo,'edit:pmTo'):'')+note('关闭时段内暂停颗粒物测量。');break;
case 'alert':title='超限提醒';body=toggle('免打扰时段','dnd')+(state.dnd?row('开始时间',state.dndFrom,'edit:dndFrom')+row('结束时间',state.dndTo,'edit:dndTo'):'')+range('超限提醒音量','alertVolume')+section('超限规则')+(state.rules.length?state.rules.map((r,i)=>row(esc(ruleSummary(r)),'','rule:'+i)).join(''):'<div class="settings-empty">暂无超限规则</div>');break;
case 'alert/new-rule':{
 const metric=metrics.find(m=>m.id===ruleDraft.metric);
 const limits=thresholdRanges[metric.id];
 const initial=ruleDraft.threshold===''?Number(metric.value):Number(ruleDraft.threshold);
 const threshold=Number(Math.max(limits.min,Math.min(limits.max,limits.min+Math.round((initial-limits.min)/limits.step)*limits.step)).toFixed(1));
 ruleDraft.threshold=String(threshold);
 const progress=(threshold-limits.min)/(limits.max-limits.min)*100;
 title=editingRule===null?'添加超限规则':'编辑超限规则';body=`<form id="settings-rule-form" class="settings-form rule-form" data-form="rule">
 <div class="settings-group settings-row-group">${row('指标',metric.name,'alert/rule-metric','','sensor')}</div>
 <input type="hidden" name="metric" value="${metric.name}">
 <fieldset class="rule-direction"><legend>触发条件</legend><div class="rule-segments">${['高于','低于'].map(direction=>`<label><input type="radio" name="direction" value="${direction}" ${ruleDraft.direction===direction?'checked':''}><span>${direction}</span></label>`).join('')}</div></fieldset>
 <div class="rule-threshold"><div class="settings-range-label"><span>阈值</span><span><output data-threshold-value for="rule-threshold-slider">${threshold}</output> <span data-rule-unit>${metric.unit}</span></span></div>
 <input id="rule-threshold-slider" class="settings-range" type="range" name="threshold" aria-label="提醒阈值" aria-valuetext="${threshold} ${metric.unit}" min="${limits.min}" max="${limits.max}" step="${limits.step}" value="${threshold}" data-threshold-slider style="--range-progress:${progress}%">
 <div class="rule-threshold-limits"><span>${limits.min} ${metric.unit}</span><span>${limits.max} ${metric.unit}</span></div></div>
 <input type="hidden" name="unit" value="${metric.unit}">
 ${editingRule===null?'':removalGroup('delete-rule','删除规则')}
 </form>`;break;
}
case 'alert/rule-metric':title='选择指标';body=`<div role="radiogroup" aria-label="提醒指标">${metrics.filter(m=>m.id!=='hcho'&&m.id!=='etvoc').map(m=>`<button type="button" class="settings-choice rating-choice" role="radio" aria-checked="${ruleDraft.metric===m.id}" data-rule-metric="${m.id}"><span class="settings-icon">${icon(settingIcon(m.name))}</span><span class="settings-row-copy"><span class="settings-row-title">${m.name}</span></span></button>`).join('')}</div>`;break;
case 'region':title='时间与地区';body=row('日期与时间','','region/time')+row('所在地',state.city,'region/city');break;
case 'region/time':title='日期与时间';body=toggle('24 小时制','clock24')+toggle('自动获取时间','autoTime')+(state.autoTime?note('自动获取时间时使用网络提供的时区。'):row('时区',state.timezone,'choose:timezone')+row('日期',state.date,'edit:date')+row('时间',state.time,'edit:time'));break;
case 'region/city':title='所在地';body=note('所在地用于室外天气和环境信息。')+row('基于网络定位',state.city,'region/auto-city')+row('手动指定所在地','','region/manual-city');break;
case 'region/auto-city':title='网络定位';body='<div class="settings-detail-card"><h3>北京市 · 朝阳区</h3>当前为页面演示位置，未调用网络定位。</div>'+action('使用此位置','use-city');break;
case 'region/manual-city':title='手动指定所在地';body=`<form class="settings-form" data-form="city">${input('搜索城市或区县','cityQuery','text','北京')}<button type="submit" class="settings-action">搜索</button></form>`;break;
case 'developer':title='开发者配置';body='<div class="developer-status"><span class="settings-icon">'+icon('wifi')+'</span><span>连接状态</span><span class="developer-status-value">不可用</span></div>'+row('刷新状态','','developer/refresh','','update')+'<button type="button" class="settings-row" data-action="developer-upload"><span class="settings-icon">'+icon('upload')+'</span><span class="settings-row-copy"><span class="settings-row-title">上报数据</span></span>'+icon('chevron').replace('<svg ','<svg class="settings-chevron" ')+'</button>'+row('私有 MQTT 配置',developerMqtt.host?'已配置':'未配置','developer/mqtt','','developer');break;
case 'developer/mqtt':title='私有 MQTT 配置';body=mqttForm();break;
case 'system':title='系统与设备';body=row('系统更新','v'+firmware.current,'system/update')+row('关于设备','','system/about')+row('恢复出厂设置','','system/reset','清除设置、绑定信息与设备数据');break;
case 'system/power':body=`<div class="power-options" role="group" aria-label="重启与关机">
 <button type="button" data-power="restart"><span>${icon('restart')}</span>重启</button>
 <button type="button" data-power="off"><span>${icon('power')}</span>关机</button>
</div>`;break;
case 'system/update':title='系统更新';body=firmwarePage();break;
case 'system/about':
 title='关于设备';
 body=aboutGroup([['品名',productName],['型号','—'],['序列号','—'],['系统版本','v'+firmware.current]])+
  aboutGroup([['PM 传感器','—'],['Wi-Fi MAC','—']])+
  aboutGroup([['制造商','青萍科技（北京）有限公司'],['电子邮件','support@qingping.co'],['网址','qingping.co']]);
 break;
default:if(key.startsWith('choose:')){const k=key.slice(7),opts={tempUnit:['°C','°F'],hchoUnit:['mg/m³','ppb'],language:['简体中文','繁體中文','English','日本語','Deutsch','Русский'],timezone:['中国标准时间（北京）','香港时间','日本时间（东京）','格林尼治标准时间（伦敦）','美国太平洋时间（洛杉矶）'],screenSaverStart:['从不','1 分钟','5 分钟','10 分钟','15 分钟','30 分钟'],powerOff:['5 分钟','15 分钟','30 分钟','从不'],batteryOff:['5 分钟','15 分钟','30 分钟','从不']};title={tempUnit:'温度单位',hchoUnit:'甲醛单位',language:'系统语言',timezone:'时区',screenSaverStart:'屏保启动时间',powerOff:'连接电源时',batteryOff:'使用电池时'}[k];body=choices(k,opts[k])+(k==='language'?note('真实设备切换语言后会重启，原型只保存选择。'):k==='timezone'?note('此页展示部分时区选项，完整时区目录将在后续细化。'):'')}else if(key.startsWith('edit:')){const k=key.slice(5);title={date:'设置日期',time:'设置时间',nightFrom:'夜间息屏开始',nightTo:'夜间息屏结束',dndFrom:'免打扰开始',dndTo:'免打扰结束',pmFrom:'PM 关闭开始',pmTo:'PM 关闭结束'}[k]||'编辑';body=`<form id="settings-edit-form" class="settings-form" data-form="edit" data-key="${k}">${input(title,k,k==='date'?'date':'time')}</form>`}else if(key.startsWith('comp:')){const m=metrics.find(m=>m.id===key.slice(5));title=m.name+'补偿';body=compensationEditor(m)}else{title='设置';body=note('该功能将在后续设计中继续细化。')}
}return {title,body}}
let overviewScroll=0;
const keyArt={
 shift:'M12 3 2 13h6v8h8v-8h6Z',
 erase:'M9 5h11q2 0 2 2v10q0 2-2 2H9l-7-7Z M12 9l6 6m0-6-6 6',
 lock:'M6 10h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2v-8q0-2 2-2Zm1 0V7a5 5 0 1 1 10 0v3M12 15v2',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 hide:'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q6 9 14 6M10 10a3 3 0 0 0 4 4'
};
const keyIcon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+keyArt[id]+'"/></svg>';
function wifiEntry(){
 return `<form class="wifi-entry" data-form="wifi" autocomplete="off">
 <div class="wifi-secret">${keyIcon('lock')}<input type="password" name="password" required aria-label="Wi-Fi 密码" placeholder="输入 Wi-Fi 密码" inputmode="none" autocomplete="new-password" spellcheck="false" autocapitalize="off"><button type="button" aria-label="显示密码" data-eye>${keyIcon('eye')}</button></div>
 <div class="wifi-keys" role="group" aria-label="Wi-Fi 键盘">
 <div class="wifi-line numbers"></div><div class="wifi-line"></div><div class="wifi-line"></div><div class="wifi-line"></div>
 <div class="wifi-line controls"><button type="button" data-key="symbols">#+=</button><button type="button" data-key="space">空格</button><button type="submit" disabled>加入</button></div>
 </div></form>`;
}
function mountWifiKeys(form){
 const field=form.elements.password,submit=form.querySelector('[type=submit]');
 const rows=form.querySelectorAll('.wifi-line');
 const symbols=form.querySelector('[data-key=symbols]');
 let special=false,shift=false;
 const chars=str=>Array.from(str,c=>'<button type="button" data-key="char">'+esc(c)+'</button>').join('');
 rows[0].innerHTML=chars('1234567890');
 function draw(){
  const keys=special?(shift?['~`|\\^[]{}<','>_+=©®€£¥•','.,?!:;@']:['!@#$%^&*()','-_=+[]{}:/','.,?;\'"~']):['qwertyuiop','asdfghjkl','zxcvbnm'];
  if(!special&&shift)keys.forEach((v,i)=>keys[i]=v.toUpperCase());
  symbols.textContent=special?'ABC':'#+=';
  rows[2].classList.toggle('inset',!special);
  rows[1].innerHTML=chars(keys[0]);
  rows[2].innerHTML=chars(keys[1]);
  rows[3].innerHTML='<button type="button" class="modifier" data-key="shift" aria-label="'+(special?'更多符号':'大写')+'" aria-pressed="'+shift+'">'+(special?(shift?'1/2':'2/2'):keyIcon('shift'))+'</button>'+chars(keys[2])+'<button type="button" class="modifier" data-key="erase" aria-label="退格">'+keyIcon('erase')+'</button>';
 }
 const sync=()=>submit.disabled=!field.value.length;
 field.addEventListener('input',sync);
 form.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()});
 form.addEventListener('click',e=>{
  const b=e.target.closest('button[type=button]');
  if(!b)return;
  const key=b.dataset.key;
  let start=field.selectionStart,end=field.selectionEnd;
  const prev=start-(Array.from(field.value.slice(0,start)).pop()?.length||0);
  if(b.hasAttribute('data-eye')){
   const show=field.type==='password';
   field.type=show?'text':'password';
   b.setAttribute('aria-label',show?'隐藏密码':'显示密码');
   b.innerHTML=keyIcon(show?'hide':'eye');
   field.setSelectionRange(start,end);
  }else if(key==='shift'||key==='symbols'){
   if(key==='symbols'){special=!special;shift=false}else shift=!shift;
   draw();
  }else{
   if(key==='erase'&&start===end)start=prev;
   field.setRangeText(key==='erase'?'':key==='space'?' ':b.textContent,start,end,'end');
   if(shift&&!special&&key==='char'&&/^[A-Z]$/.test(b.textContent)){shift=false;draw()}
   sync();
  }
  field.focus({preventScroll:true});
 });
 draw();field.focus({preventScroll:true});
}
let linkCode='',linkExpires=0,pairingTimer;
function issueLinkCode(){
 const number=crypto.getRandomValues(new Uint32Array(1))[0]%1000000;
 linkCode=String(number).padStart(6,'0');
 linkExpires=Date.now()+pairingLifetimeMs;
}
function updatePairingTime(){
 const panel=root.querySelector('.qingping-pairing[data-expires]');
 if(!panel||root.hidden)return;
 const remaining=Number(panel.dataset.expires)-Date.now();
 const seconds=Math.max(0,Math.ceil(remaining/1000));
 const clock=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 panel.querySelector('[data-code-time]').textContent=seconds?'有效期 '+clock:panel.dataset.codeLabel+'已过期，点右上角刷新';
 panel.querySelector('.qingping-code').hidden=!seconds;
 if(seconds)pairingTimer=setTimeout(updatePairingTime,Math.min(1000,remaining));
}
function renderSettings(){
 clearTimeout(pairingTimer);
 const previousList=root.querySelector('.settings-home-content');
 if(previousList&&!root.hidden)overviewScroll=previousList.scrollTop;
 const key=path.at(-1)||'overview',{title,body}=getContent(key);
 if(key!=='system/update'&&['downloading','verifying'].includes(firmware.phase))firmware.deferred=true;
root.toggleAttribute('data-other-settings', !/^(rating|wifi)(\/|$)/.test(key)&&!['apps','apps/home','apps/iot'].includes(key));
if(key==='system/update'&&['installing','restarting','complete'].includes(firmware.phase)){
 root.innerHTML='<div class="settings-content firmware-stage">'+body+'</div>';
 return;
}
root.innerHTML=`${key==='overview'||key==='system/power'?'':`<div class="settings-heading"><button type="button" class="settings-back" aria-label="返回上一级" data-back>${icon('back')}</button><h2>${title}</h2>${key==='developer/mqtt'?'<button type="submit" form="developer-mqtt-form" class="settings-header-preview">保存</button>':''}${['apps','apps/home','apps/iot','automation/code'].includes(key)?`<button type="button" class="settings-header-add" data-action="${key==='automation/code'?'renew-link-code':'qingping-refresh'}" aria-label="刷新${key==='automation/code'?'验证码':'配对码'}">`+icon('update')+'</button>':''}${key==='sensor/compensation'?'<button type="button" class="settings-header-add" data-action="new-compensation" aria-label="添加读数补偿"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>':''}${(key.startsWith('comp:')||key==='sensor/compensation-edit')?'<button type="submit" form="settings-comp-form" class="settings-header-preview">保存</button>':''}${key==='alert/new-rule'?'<button type="submit" form="settings-rule-form" class="settings-header-preview">保存</button>':''}${key==='sound/edit-alarm'?'<button type="submit" form="settings-alarm-form" class="settings-header-preview">保存</button>':''}${key.startsWith('edit:')?'<button type="submit" form="settings-edit-form" class="settings-header-preview">保存</button>':''}${key==='display/saver'?'<button type="button" class="settings-header-preview" data-action="preview-saver">预览</button>':''}${key==='sound' || key==='sound/alarms'?'<button type="button" class="settings-header-add" data-action="new-alarm" aria-label="添加闹钟"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>':''}${key==='alert'?'<button type="button" class="settings-header-add" data-action="new-rule" aria-label="添加超限规则"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>':''}</div>`}<div class="settings-content ${key==='overview'?'settings-home-content':''}">${body}<div class="settings-status-message" role="status">${toast}</div></div>`;if(key==='overview')root.querySelector('.settings-home-content').scrollTop=overviewScroll;toast='';
updatePairingTime();
if(key==='overview'||key==='system')syncFirmwareNotice();
if(key==='wifi/join')mountWifiKeys(root.querySelector('.wifi-entry'));
if(key==='wifi/other'){
 const form=root.querySelector('[data-form="other-wifi"]');
 form.elements.security.onchange=()=>form.querySelector('[type=submit]').textContent=form.elements.security.value==='None'?'加入':'下一步';
}
snowTimePicker.mount(root);snowTimePicker.mountDates(root);if(calibrationStatus==='running')updateCalibration()}
function confirmDestructive({title,message,button,symbol='trash',tone='danger',onConfirm}){
 if(root.querySelector('.settings-reset-dialog[open]'))return;
 const previous=document.activeElement;
 const dialog=document.createElement('dialog');
 dialog.className='settings-reset-dialog';dialog.dataset.tone=tone;
 dialog.setAttribute('aria-labelledby','reset-dialog-title');
 dialog.setAttribute('aria-describedby','reset-dialog-description');
 dialog.innerHTML=`<div class="reset-dialog-title"><div class="reset-dialog-symbol" aria-hidden="true">${icon(symbol)}</div><h3 id="reset-dialog-title">${esc(title)}</h3></div><p id="reset-dialog-description">${esc(message)}</p><div class="reset-dialog-actions"><button type="button" data-cancel>取消</button><button type="button" data-confirm>${esc(button)}</button></div>`;
 root.append(dialog);
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
 dialog.querySelector('[data-confirm]').onclick=()=>{dialog.close();onConfirm()};
 dialog.addEventListener('close',()=>{dialog.remove();if(previous.isConnected)previous.focus()},{once:true});
 dialog.showModal();dialog.querySelector('[data-cancel]').focus();
}
// Prototype only: simulate the device screen without changing host power or saved settings.
// The prototype receives simulated cable and battery values from the power guide.
let chargingLevel=null;
function drawOffScreen(preview){
 const level=chargingLevel;
 if(level===null){
  preview.replaceChildren();
  preview.setAttribute('aria-label','已关机，轻触屏幕重新开机');
  return;
 }
 const full=level===100;
 preview.setAttribute('aria-label',`${full?'已充满':'关机充电中'}，电量 ${level}%`);
 if(!preview.querySelector('.charge-battery')){
  preview.innerHTML=`<div class="charge-battery" aria-hidden="true">
   <svg viewBox="0 0 240 114" class="charge-gauge">
    <rect x="2.5" y="2.5" width="219" height="109" rx="24.5" fill="none" stroke="#F5F6F7" stroke-width="5"/>
    <rect x="229" y="38" width="11" height="38" rx="5.5" fill="#F5F6F7"/>
    <defs><clipPath id="battery-interior"><rect x="12" y="12" width="200" height="90" rx="15"/></clipPath></defs>
    <rect class="charge-fill" x="12" y="12" height="90" fill="#22C55E" clip-path="url(#battery-interior)"/>
   </svg>
   <div class="charge-value"><span></span>%</div>
  </div>`;
 }
 const battery=preview.firstElementChild;
 battery.querySelector('.charge-fill').setAttribute('width',200*level/100);
 battery.querySelector('.charge-value span').textContent=level;
}
window.setChargingPreview=level=>{
 chargingLevel=Number.isFinite(level)?Math.max(0,Math.min(100,Math.round(level))):null;
 const bolt=document.querySelector('.status .charge-bolt');
 bolt.hidden=chargingLevel===null||chargingLevel===100;
 const batteryLabel=chargingLevel===null?'电量充足':(chargingLevel===100?'已充满':'正在充电');
 bolt.closest('.status').setAttribute('aria-label','Wi-Fi 已连接，10点30分，'+batteryLabel);
 const off=root.querySelector('.power-preview[data-off]');
 if(off)drawOffScreen(off);
};
if(new URLSearchParams(location.search).get('charging')==='1')window.setChargingPreview(75);
function powerArtwork(booting){
 return `<img class="power-wordmark" src="assets/branding/qingping-wordmark-white.svg" alt="Qingping">${booting?'<div class="boot-dots" aria-hidden="true"><i></i><i></i><i></i></div>':''}`;
}
function previewPower(restart,loop=false){
 const preview=document.createElement('dialog');
 preview.className='power-preview';
 const chargingDemo=initialSection==='system/charging';
 let timer;
 function boot(label){
  delete preview.dataset.off;
  preview.dataset.phase='boot';
  preview.setAttribute('aria-label',label);
  preview.innerHTML=powerArtwork(true);
  if(!loop)timer=setTimeout(()=>preview.close(),1800);
 }
 function powerOff(){
  preview.dataset.phase='off';
  preview.dataset.off='';
  drawOffScreen(preview);
 }
 root.append(preview);
 preview.addEventListener('close',()=>{
  clearTimeout(timer);preview.remove();path=[];setPage('indoor');
 },{once:true});
 if(restart)boot(loop?'正在开机':'正在重启');
 else if(chargingDemo)powerOff();
 else{
  preview.dataset.phase='shutdown';
  preview.setAttribute('aria-label','正在关机');
  preview.innerHTML=powerArtwork(false);
  timer=setTimeout(powerOff,800);
 }
 preview.addEventListener('cancel',event=>event.preventDefault());
 preview.addEventListener('click',()=>{
  if(!chargingDemo&&preview.hasAttribute('data-off')&&chargingLevel===null)boot('正在开机');
 });
 preview.showModal();
}
function confirmDisconnect(name){
 confirmDestructive({
  title:'断开连接？',symbol:'unlink',button:'断开',
  message:`断开后，${name} 将无法访问此设备。其他服务不受影响。`,
  onConfirm(){
   const index=matterDemoServices.indexOf(name);
   if(index!==-1)matterDemoServices.splice(index,1);
   renderSettings();
  }
 });
}
function confirmFactoryReset(){
 confirmDestructive({title:'恢复出厂设置？',message:'将清除所有设置与绑定信息。此操作无法撤销。',button:'恢复出厂设置',symbol:'reset',onConfirm:()=>{
  state={...defaults,alarms:[],rules:[],compensations:{}};
  save();syncRatings();path=[];renderSettings();
 }});
}
function go(key){if(key==='developer/refresh'){toast='未连接私有 MQTT 服务，连接状态不可用。';renderSettings();return}if(path.at(-1)?.startsWith('comp:')||path.at(-1)==='sensor/compensation-edit'){const form=root.querySelector('#settings-comp-form');compensationDrafts[form.dataset.key]={direction:form.elements.sign.value,amount:form.elements.amount.value,unit:form.elements.unit.value}}else if(key.startsWith('comp:')||key==='sensor/compensation-edit'){compensationDrafts={}}if(path.at(-1)==='alert/new-rule'){const form=root.querySelector('#settings-rule-form');ruleDraft.threshold=form.elements.threshold.value;ruleDraft.direction=form.elements.direction.value}if(path.at(-1)==='sound/edit-alarm'){alarmDraft.time=root.querySelector('[name=alarmTime]').value}if(key==='system/reset'){confirmFactoryReset();return}path.push(key);renderSettings()}
root.addEventListener('click',e=>{if(e.target.matches('.power-options')){path.pop();renderSettings();return}const b=e.target.closest('button');if(!b)return;if(b.dataset.ai){aiCommand(b.dataset.ai);return}if(b.dataset.disconnect){confirmDisconnect(b.dataset.disconnect);return}if(b.dataset.power){previewPower(b.dataset.power==='restart');return}if(b.dataset.compMetric){compensationMetric=b.dataset.compMetric;path.pop();if(path.at(-1)!=='sensor/compensation-edit')path[path.length-1]='comp:'+compensationMetric;renderSettings();return}if(b.dataset.ruleMetric){if(ruleDraft.metric!==b.dataset.ruleMetric)ruleDraft.threshold='';ruleDraft.metric=b.dataset.ruleMetric;renderSettings();return}if(b.dataset.alarmChoice){alarmDraft[b.dataset.alarmChoice]=b.dataset.value;renderSettings();return}if(b.hasAttribute('data-alarm-toggle')){alarmDraft.time=root.querySelector('[name=alarmTime]').value;alarmDraft.snooze=!alarmDraft.snooze;renderSettings();return}if(b.hasAttribute('data-back')){
 if(aiReturn&&path.at(-1)==='ai'){path=[];setPage('ai');return}
 if(updateOrigin&&path.at(-1)==='system/update'){
   path=[];
   setPage(updateOrigin);
   if(!statusUpdate.hidden)statusUpdate.focus({preventScroll:true});
   return;
 }
 path.pop();renderSettings();return
}if(b.dataset.go){let key=b.dataset.go;if(key==='wifi/other')manualNetwork={ssid:'',security:'WPA2/WPA3'};if(key.startsWith('network:')){selectedNetwork=key.slice(8);if(selectedNetwork==='Qingping Guest'){state.network=selectedNetwork;save();toast='已连接演示网络';renderSettings()}else go('wifi/join')}else if(key.startsWith('alarm:')){const i=Number(key.slice(6));if(state.alarms[i]){editingAlarm=i;alarmDraft={...state.alarms[i]};go('sound/edit-alarm')}}else if(key.startsWith('rule:')){const i=Number(key.slice(5));if(state.rules[i]){editingRule=i;ruleDraft=readRule(state.rules[i]);go('alert/new-rule')}}else go(key);return}if(b.dataset.toggle){state[b.dataset.toggle]=!state[b.dataset.toggle];if(b.dataset.toggle==='autoTime'){state.timeSetAt=Date.now();refreshNoise()}save();renderSettings();return}if(b.dataset.choice){const k=b.dataset.choice;state[k]=typeof defaults[k]==='number'?Number(b.dataset.value):b.dataset.value;save();if(['pmStandard','hchoStandard','humidityStandard'].includes(k))syncRatings();renderSettings();return}const a=b.dataset.action;if(a==='renew-link-code'){issueLinkCode();renderSettings();return}if(a==='developer-upload'){toast='未连接私有 MQTT 服务，暂时无法上报数据。';renderSettings()}else if(a==='new-compensation'){compensationMetric=(metrics.find(m=>m.id!=='etvoc'&&state.compensations[m.id]===undefined)||metrics[0]).id;compensationDrafts={};go('sensor/compensation-edit')}else if(a==='delete-rule'&&editingRule!==null){confirmDestructive({title:'删除超限规则？',message:'删除后，该规则将停止生效。',button:'删除规则',onConfirm:()=>{state.rules.splice(editingRule,1);editingRule=null;save();path.pop();renderSettings()}})}else if(a==='delete-alarm'&&editingAlarm!==null){confirmDestructive({title:'删除闹钟？',message:'删除后，该闹钟将停止提醒。',button:'删除闹钟',onConfirm:()=>{state.alarms.splice(editingAlarm,1);editingAlarm=null;save();path.pop();renderSettings()}})}else if(a==='toggle-temp-unit'){state.tempUnit=state.tempUnit==='°C'?'°F':'°C';save();renderSettings()}else if(a==='qingping-refresh'){newQingpingCode();renderSettings()}else if(a==='matter-refresh'){toast='配对信息需由真实设备生成，当前尚未获取。';renderSettings()}else if(a==='forget'){if(confirm('删除已保存的演示网络？')){state.network='';save();path.pop();renderSettings()}}else if(a==='app-download'){toast='下载二维码将在连接真实服务后提供。';renderSettings()}else if(a==='new-alarm'){editingAlarm=null;alarmDraft={time:'07:00',repeat:'不重复',ring:'活泼钢琴',snooze:true};go('sound/edit-alarm')}else if(a==='new-rule'){editingRule=null;ruleDraft={metric:metrics[0].id,direction:'高于',threshold:''};go('alert/new-rule')}else if(a==='use-city'){state.city='北京市 · 朝阳区';save();path.pop();renderSettings()}else if(a==='check-update'||a==='install-update'){runFirmwarePreview(a==='install-update')}else if(a==='calibrate'){confirmDestructive({title:'校准 CO₂ 传感器？',message:'请确认设备已放在通风的窗边或户外，并避免面向设备呼吸。校准预计需要 5 分钟。',button:'开始校准',symbol:'sensor',tone:'standard',onConfirm:startCalibration})}else if(a==='clear-comp'){confirmDestructive({title:'清除读数补偿？',message:'清除后，该指标将恢复为未补偿的读数。',button:'清除补偿',onConfirm:()=>{delete state.compensations[compensationMetric];compensationDrafts={};save();path.pop();renderSettings()}})}else if(a==='reset-demo'){if(confirm('重置本地演示设置？')){state={...defaults,alarms:[],rules:[],compensations:{}};save();syncRatings();path=[];renderSettings()}}else if(a==='preview-saver'){if(state.screenSaver==='翻页时钟')window.showFlipSaver();else window.showAnalogSaver()}});
root.addEventListener('input',e=>{if(e.target.hasAttribute('data-comp-slider')){
 const slider=e.target;
 root.querySelector('[data-comp-value]').textContent=slider.value;
 slider.style.setProperty('--range-progress',(Number(slider.value)/Number(slider.max)*100)+'%');
 slider.setAttribute('aria-valuetext',slider.value+' '+slider.form.elements.unit.value);
 return;
}if(e.target.hasAttribute('data-threshold-slider')){
 const slider=e.target;
 ruleDraft.threshold=slider.value;
 root.querySelector('[data-threshold-value]').textContent=slider.value;
 slider.style.setProperty('--range-progress',((Number(slider.value)-Number(slider.min))/(Number(slider.max)-Number(slider.min))*100)+'%');
 slider.setAttribute('aria-valuetext',slider.value+' '+root.querySelector('[data-rule-unit]').textContent);
 return;
}const k=e.target.dataset.range;if(k){state[k]=Number(e.target.value);e.target.style.setProperty('--range-progress',state[k]+'%');save();root.querySelector(`[data-range-value="${k}"]`).textContent=state[k]+'%'}});
root.addEventListener('submit',e=>{e.preventDefault();const f=e.target,fd=new FormData(f);switch(f.dataset.form){case 'developer-mqtt':developerMqtt={host:fd.get('mqttHost').trim(),port:fd.get('mqttPort'),clientId:fd.get('mqttClientId'),username:fd.get('mqttUsername'),password:fd.get('mqttPassword'),tls:fd.has('mqttTls')};path.pop();toast='配置已保存在当前预览中，尚未连接 MQTT 服务。';break;case 'wifi':state.network=selectedNetwork;path.pop();if(path.at(-1)==='wifi/other')path.pop();toast='已连接演示网络';break;case 'other-wifi':manualNetwork={ssid:fd.get('ssid'),security:fd.get('security')};if(manualNetwork.security!=='None'){selectedNetwork=manualNetwork.ssid;go('wifi/join');return}state.network=fd.get('ssid');path.pop();toast='已保存演示网络';break;case 'alarm':{const alarm={time:fd.get('alarmTime'),repeat:fd.get('repeat'),ring:fd.get('ring'),snooze:fd.has('snooze')};if(editingAlarm===null)state.alarms.push(alarm);else state.alarms[editingAlarm]=alarm;editingAlarm=null;path.pop();break;}case 'rule':{const rule={metric:ruleDraft.metric,direction:fd.get('direction'),threshold:fd.get('threshold')};if(editingRule===null)state.rules.push(rule);else state.rules[editingRule]=rule;editingRule=null;path.pop();break;}case 'edit':state[f.dataset.key]=fd.get(f.dataset.key);if(f.dataset.key==='time'){state.timeSetAt=Date.now();refreshNoise()}path.pop();break;case 'comp':state.compensations[f.dataset.key]=(fd.get('sign')==='加'?'+':'−')+fd.get('amount')+' '+fd.get('unit');path.pop();break;case 'city':toast='示例搜索结果：北京市 · 朝阳区';state.city='北京市 · 朝阳区';path.pop();break}save();renderSettings()});
const initialSection=new URLSearchParams(location.search).get('settings-section');
if(!state.autoTime&&!state.timeSetAt)state.timeSetAt=Date.now();
setInterval(refreshNoise,1000);
document.addEventListener('visibilitychange',refreshNoise);
syncRatings();if(['ai/engines','ai/check','ai/privacy','ai/consent'].includes(initialSection)){
 path=['ai',initialSection];setPage('settings');
}else if(initialSection==='automation/code'){path=['automation','automation/code'];setPage('settings')}else if(initialSection==='wifi/join'){selectedNetwork='Snow Studio';path=['wifi','wifi/join'];setPage('settings')}else if(['system/power','system/loading','system/charging'].includes(initialSection)){path=['system','system/power'];setPage('settings');if(initialSection==='system/loading')previewPower(true,true);
 if(initialSection==='system/charging'){
  const level=Number(new URLSearchParams(location.search).get('level')??75);
  window.setChargingPreview(Number.isFinite(level)?level:75);
  previewPower(false);
 }}else if(initialSection==='system/update'){path=['system','system/update'];setPage('settings')}else if(groups.some(([id])=>id===initialSection)||initialSection==='sensor/manual'){path=initialSection==='sensor/manual'?['sensor','sensor/co2','sensor/manual']:[initialSection];setPage('settings')}else if(window.snowInitialHash==='#settings-full'){path=[];setPage('settings')}else if(window.snowInitialHash==='#settings'){setPage('settings')}else if(window.snowInitialHash==='#rating'){path=['rating'];setPage('settings')}else if(window.snowInitialHash==='#language-units'){path=['language-units'];setPage('settings')}
// Full-screen visual previews. Production firmware supplies the actual trigger and audio.
const reminderScreen=document.createElement('section');
reminderScreen.className='snow-reminder';
reminderScreen.hidden=true;
reminderScreen.tabIndex=-1;
reminderScreen.setAttribute('role','alertdialog');
reminderScreen.setAttribute('aria-modal','true');
reminderScreen.setAttribute('aria-labelledby','reminder-title');
reminderScreen.setAttribute('aria-describedby','reminder-value reminder-detail');
root.parentElement.append(reminderScreen);
for(const type of ['pointerdown','pointerup','pointercancel'])reminderScreen.addEventListener(type,e=>e.stopPropagation());
// Touch browsers can defer :active until release. Paint on contact without firing the action.
reminderScreen.addEventListener('pointerdown',e=>{
 const button=e.target.closest('[data-reminder-action]');
 if(!button||!e.isPrimary||e.button!==0)return;
 button.classList.add('pressed');
 button.setPointerCapture(e.pointerId);
});
reminderScreen.addEventListener('pointermove',e=>{
 const button=e.target.closest('[data-reminder-action]');
 if(!button||!button.hasPointerCapture(e.pointerId))return;
 const r=button.getBoundingClientRect();
 button.classList.toggle('pressed',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
});
reminderScreen.addEventListener('lostpointercapture',e=>e.target.classList.remove('pressed'));
const snoozeMinutes=5;
const reminderPaths={
 snooze:'M12 3a9 9 0 1 0 9 9M12 7v5l3 2M16 3h5l-5 5h5',
 stop:'M7 5h10q2 0 2 2v10q0 2-2 2H7q-2 0-2-2V7q0-2 2-2Z',
 confirm:'m5 12 4.5 4.5L19 7',
 trend:'M3 4v16h18M6 15l5-6 4 3 6-7'
};
const reminderWave='<span class="reminder-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
const reminderIcon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${reminderPaths[name]}"/></svg>`;
function updateReminderGrade({detail:metric}){
 const rgb=metric.color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
 const [r,g,b]=rgb.map(channel=>{
  const c=channel/255;
  return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
 });
 const luminance=.2126*r+.7152*g+.0722*b;
 reminderScreen.style.setProperty('--grade-rgb',rgb.join(' '));
 reminderScreen.style.setProperty('--grade-ink',luminance<.18?'white':'#050607');
 reminderScreen.querySelector('#reminder-value strong').textContent=metric.value;
 reminderScreen.toggleAttribute('data-long-value',String(metric.value).length>4);
}
// Share the same SVG paths with the assistant and its design guide.
window.snowIcon=name=>name==='trend'?reminderIcon(name):icon(name);
function showReminder(event){
 if(!reminderScreen.hidden)return;
 const alarm=event.type==='alarm';
 const metric=alarm?null:metrics.find(m=>m.id===event.metric);
 if(!alarm&&(!metric||!thresholdRanges[metric.id]||!Number.isFinite(Number(event.threshold))))return;
 const value=alarm?event.time:metric.value;
 const title=alarm?'闹钟':metric.name+' 超限提醒';
 const detail=alarm?event.date.toLocaleDateString('zh-CN',{month:'long',day:'numeric'})+'　'+event.date.toLocaleDateString('zh-CN',{weekday:'long'}):
  (event.direction==='低于'?'低于设定下限 ':'高于设定上限 ')+event.threshold+' '+metric.unit;
 const button=(action,label)=>`<button type="button" data-reminder-action="${action}"><span>${reminderIcon(action)}${label}</span></button>`;
 const actions=alarm?(event.snooze?button('snooze',snoozeMinutes+' 分钟后提醒'):'')+button('stop','停止响铃'):
  button('confirm','知道了')+button('trend','查看趋势');
 reminderScreen.dataset.kind=event.type;
 reminderScreen.removeAttribute('data-long-value');
 reminderScreen.innerHTML=`
  <h2 id="reminder-title">${reminderWave}<span>${esc(title)}</span>${reminderWave}</h2>
  <div class="reminder-body">
   <div class="reminder-signal" aria-hidden="true">${icon(alarm?'alarm':settingIcon(metric.name))}</div>
   <div class="reminder-copy">
    <div id="reminder-value"><strong>${esc(value)}</strong>${alarm?'':'<span>'+esc(metric.unit)+'</span>'}</div>
    <p id="reminder-detail">${esc(detail)}</p>
   </div>
  </div>
  <div class="reminder-actions">${actions}</div>`;
 const onGradeChange=e=>{if(e.detail===metric)updateReminderGrade(e)};
 if(metric){
  window.addEventListener('snow-grade-change',onGradeChange);
  applyGrade(metric,grading[metric.id]);
 }
 const previous=document.activeElement;
 const behind=[...root.parentElement.children].filter(el=>el!==reminderScreen&&!el.inert);
 behind.forEach(el=>el.inert=true);
 reminderScreen.hidden=false;
 reminderScreen.focus({preventScroll:true});
 reminderScreen.onclick=e=>{
  const target=e.target.closest('[data-reminder-action]');
  if(!target)return;
  const r=target.getBoundingClientRect();
  if(e.detail&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))return;
  const action=target.dataset.reminderAction;
  reminderScreen.hidden=true;
  reminderScreen.onclick=null;
  window.removeEventListener('snow-grade-change',onGradeChange);
  behind.forEach(el=>el.inert=false);
  previous?.focus({preventScroll:true});
  if(action==='trend')window.openMetricHistory(metric);
  if(action==='snooze'){
   const delay=snoozeMinutes*60000;
   const next=new Date(event.date.getTime()+delay);
   const time=[next.getHours(),next.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':');
   const message=document.createElement('div');
   message.className='reminder-feedback';
   message.setAttribute('role','status');
   message.textContent=time+' 再次提醒';
   root.parentElement.append(message);
   setTimeout(()=>message.remove(),2200);
   setTimeout(()=>showReminder({...event,time,date:next}),delay);
  }
 };
}
function previewReminder(kind){
 if(kind==='alarm'){
  const alarm=state.alarms.find(a=>a.enabled!==false)||{time:'07:00',snooze:true};
  const date=new Date(state.date+'T'+alarm.time);
  showReminder({type:'alarm',date,time:alarm.time,snooze:alarm.snooze});
 }else if(kind==='alert'){
  const match=state.rules.map(readRule).find(r=>{
   const m=metrics.find(m=>m.id===r.metric);
   return m&&thresholdRanges[r.metric]&&(r.direction==='低于'?Number(m.value)<Number(r.threshold):Number(m.value)>Number(r.threshold));
  });
  showReminder({type:'alert',...(match||{metric:'co2',direction:'高于',threshold:800})});
 }
}
window.previewReminder=previewReminder;
window.addEventListener('DOMContentLoaded',()=>previewReminder(new URLSearchParams(location.search).get('reminder')),{once:true});
})();
