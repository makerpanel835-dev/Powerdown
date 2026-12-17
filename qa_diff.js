const { chromium } = require('/home/user/.pw/node_modules/playwright');
const route = process.argv[2]||'/';
const vw = parseInt(process.argv[3]||'1440');
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']});
  const p=await b.newPage({viewport:{width:vw,height:900}});
  const grab = async (host)=>{
    await p.goto(host+route,{waitUntil:'load',timeout:120000});
    await p.waitForTimeout(1800);
    const h=await p.evaluate(()=>document.body.scrollHeight);
    for(let y=0;y<h;y+=500){await p.evaluate(_y=>window.scrollTo(0,_y),y);await p.waitForTimeout(50);}
    await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(600);
    return await p.evaluate(()=>{
      const secs=[...document.querySelectorAll('main > *, main > div > *, body div.min-h-screen > section, body div.min-h-screen > footer, body div.min-h-screen > div')];
      const uniq=[];
      secs.forEach(s=>{ if(!uniq.some(u=>u.contains(s))) uniq.push(s); });
      return {
        total: document.body.scrollHeight,
        list: uniq.map(s=>{const r=s.getBoundingClientRect(); return {tag:s.tagName.toLowerCase(), y:Math.round(r.y+window.scrollY), h:Math.round(r.height), txt:(s.innerText||'').replace(/\n/g,' ').slice(0,55)};})
      };
    });
  };
  const a = await grab('https://powerdown.in');
  const b2 = await grab('http://localhost:3000');
  console.log(`\n=== ${route} @${vw} ===  ref total=${a.total}  replica total=${b2.total}  delta=${b2.total-a.total}`);
  const n=Math.max(a.list.length,b2.list.length);
  for(let i=0;i<n;i++){
    const x=a.list[i], y=b2.list[i];
    const dh = (x&&y)? y.h-x.h : '';
    const flag = (x&&y&&Math.abs(dh)>12)?'  <-- DELTA':'';
    console.log(`${String(i).padStart(2)} ref[${x?`y${x.y} h${x.h} ${x.txt}`:'-'}]  |  rep[${y?`y${y.y} h${y.h} ${y.txt}`:'-'}]  dh=${dh}${flag}`);
  }
  await b.close();
})();
