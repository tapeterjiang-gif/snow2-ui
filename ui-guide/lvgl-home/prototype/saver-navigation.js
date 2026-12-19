(()=>{
 const modes=[
  {hash:'#analog',id:'analog-saver',show:'showAnalogSaver',hide:'hideAnalogSaver'},
  {hash:'#flip',id:'flip-saver',show:'showFlipSaver',hide:'hideFlipSaver'}
 ];
 // A preview always owns the screen; opening another preview releases the old one.
 modes.forEach(mode=>{
  const show=window[mode.show];
  window[mode.show]=()=>{
   modes.forEach(other=>{if(other!==mode&&!document.getElementById(other.id).hidden)window[other.hide]()});
   show();
  };
 });
 // Legacy links open the current default clock.
 if(window.snowInitialHash==='#screensaver')window.showAnalogSaver();
 // Named iframe links may navigate within the document instead of reloading it.
 window.addEventListener('hashchange',()=>{
  const hash=location.hash==='#screensaver'?'#analog':location.hash;
  const mode=modes.find(mode=>mode.hash===hash);
  if(!mode)return;
  window[mode.show]();
  if(new URLSearchParams(location.search).has('embed'))history.replaceState(null,'',location.pathname+location.search);
 });
})();
