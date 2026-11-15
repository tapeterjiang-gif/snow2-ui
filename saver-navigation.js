(()=>{
 const modes=[
  {hash:'#screensaver',id:'environment-saver',show:'showEnvironmentSaver',hide:'hideEnvironmentSaver'},
  {hash:'#horizon',id:'horizon-saver',show:'showHorizonSaver',hide:'hideHorizonSaver'},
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
 // Named iframe links may navigate within the document instead of reloading it.
 window.addEventListener('hashchange',()=>{
  const mode=modes.find(mode=>mode.hash===location.hash);
  if(!mode)return;
  window[mode.show]();
  if(new URLSearchParams(location.search).has('embed'))history.replaceState(null,'',location.pathname+location.search);
 });
})();
