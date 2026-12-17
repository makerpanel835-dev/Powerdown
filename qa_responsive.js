const { chromium } = require('/home/user/.pw/node_modules/playwright');
const fs=require('fs');
const routes=['/','/vps','/games','/about','/contact','/blog','/knowledge-base','/terms-of-services','/faq'];
const sizes=[[390,844,'mobile'],[768,1024,'tablet'],[1440,900,'desktop']];
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']});
  fs.mkdirSync('/home/user/qa/responsive',{recursive:true});
  const problems=[];
  for(const [w,h,tag] of sizes){
    const p=await b.newPage({viewport:{width:w,height:h}});
    for(const r of routes){
      await p.goto('http://localhost:3100'+r,{waitUntil:'load',timeout:60000});
      await p.waitForTimeout(900);
      const res=await p.evaluate(()=>({
        docW:document.documentElement.scrollWidth,
        winW:window.innerWidth,
        bodyH:document.body.scrollHeight,
        overflowEls:(()=>{
          const bad=[];
          document.querySelectorAll('*').forEach(el=>{
            const r=el.getBoundingClientRect();
            if(r.width>0 && r.right>window.innerWidth+2){
              const cs=getComputedStyle(el);
              if(cs.position==='fixed') return;
              bad.push({tag:el.tagName.toLowerCase(),cls:(el.className||'').toString().slice(0,60),right:Math.round(r.right),w:Math.round(r.width)});
            }
          });
          return bad.slice(0,5);
        })()
      }));
      const slug=r==='/'?'home':r.replace(/\//g,'_').replace(/^_/,'');
      const overflow=res.docW>res.winW+2;
      if(overflow) problems.push({route:r,tag,docW:res.docW,winW:res.winW,els:res.overflowEls});
      console.log(`${tag.padEnd(8)} ${r.padEnd(22)} docW=${res.docW} winW=${res.winW} ${overflow?'*** HORIZONTAL OVERFLOW ***':'ok'}`);
      if(overflow) console.log('   culprits:',JSON.stringify(res.overflowEls));
      if(r==='/'||r==='/vps'){
        await p.screenshot({path:`/home/user/qa/responsive/${slug}-${tag}.png`,fullPage:true});
      }
    }
    await p.close();
  }
  fs.writeFileSync('/home/user/qa/responsive/problems.json',JSON.stringify(problems,null,1));
  console.log('\nTOTAL OVERFLOW ISSUES:',problems.length);
  await b.close();
})();
