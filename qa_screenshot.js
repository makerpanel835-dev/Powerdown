const { chromium } = require('/home/user/.pw/node_modules/playwright');
const fs=require('fs');
const label = process.argv[2] || 'now';
const routes = (process.argv[3]||'/').split(',');
const vw = parseInt(process.argv[4]||'1440');
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']});
  const p=await b.newPage({viewport:{width:vw,height:900}});
  fs.mkdirSync(`/home/user/qa/${label}`,{recursive:true});
  for(const r of routes){
    await p.goto('http://localhost:3000'+r,{waitUntil:'load',timeout:120000});
    await p.waitForTimeout(1200);
    const h=await p.evaluate(()=>document.body.scrollHeight);
    for(let y=0;y<h;y+=500){await p.evaluate(_y=>window.scrollTo(0,_y),y);await p.waitForTimeout(60);}
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(700);
    const name=r==='/'?'home':r.replace(/\//g,'_').replace(/^_/,'');
    await p.screenshot({path:`/home/user/qa/${label}/${name}-${vw}.png`,fullPage:true});
    console.log('shot',r,'height',await p.evaluate(()=>document.body.scrollHeight));
  }
  await b.close();
})();
