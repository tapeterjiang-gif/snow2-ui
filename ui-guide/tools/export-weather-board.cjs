// Run with the Snow 2 guide on port 4173. Capture the static overview without the site header.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1380,height:960}});
  await page.goto('http://127.0.0.1:4173/ui-guide/savers.html#weather-icons');
  const board=page.locator('.weather-board');
  await board.waitFor({state:'visible'});
  await board.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(img=>img.decode())));
  assert.equal(await board.locator('figure').count(),25);
  await page.addStyleTag({content:`
    .site-nav,.weather-board .resource-links,.weather-set figure div{display:none!important}
    .weather-board{padding:32px 36px;background:#f4f5ef}
    .weather-board h4{margin-top:0;font-size:26px}
    .weather-set{margin-top:20px;padding-top:16px}
    .weather-set h5,.weather-set p{display:inline-block;margin-right:22px}
    .weather-set>div{margin-top:8px}
    .weather-set button{height:110px}
    .weather-set img{width:106px}
    .weather-set figcaption{justify-content:center}
  `});
  await board.locator(':scope > p').evaluate(el=>el.textContent='Snow 2   /   21 种状态，25 张图标。带「新增」标记的 17 张为本次补充设计，未区分昼夜的图标全天共用。');
  await board.screenshot({path:'ui-guide/flip-handoff/weather-board.png'});
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
