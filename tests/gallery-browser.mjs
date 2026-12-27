import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('site');
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  const file=resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
  if(!file.startsWith(root+sep))throw Error('invalid path');
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png'})[extname(file)]||'application/octet-stream');
  res.end(await readFile(file));
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const repo='https://github.com/drkarimelshenawy/CashTracker/releases/download/';
const api='https://api.github.com/repos/drkarimelshenawy/CashTracker/releases?per_page=30';
const latest='1.0.10',latestUrl=repo+'v'+latest+'/CashTracker-'+latest+'.apk';
const release=(version,published_at)=>({tag_name:'v'+version,published_at,draft:false,prerelease:false,assets:[{name:'CashTracker-'+version+'.apk',state:'uploaded',size:13607675,browser_download_url:repo+'v'+version+'/CashTracker-'+version+'.apk'}]});
const feed=[release('1.0.8','2026-12-25T00:00:00Z'),release(latest,'2026-12-26T00:00:00Z'),release('1.0.9','2026-12-27T00:00:00Z'),{...release('1.0.11','2026-12-28T00:00:00Z'),prerelease:true}];
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(url=>!url.href.startsWith(base),r=>r.request().url()===api?r.fulfill({json:feed}):r.abort());
  await page.goto(base+'/#app/cash');
  const cards=page.locator('.gallery-card'),count=await cards.count();
  assert.equal(count,7);
  assert.equal(await page.locator('.gallery-modal').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await page.locator('.detail-hero .green-download').waitFor({state:'visible'});
  assert.equal(await page.locator('.detail-hero .green-download').getAttribute('href'),latestUrl);
  await cards.first().scrollIntoViewIfNeeded();
  await cards.first().locator('img').evaluate(e=>e.decode());
  const rail=page.locator('.preview-rail');
  if(width<600){
   assert.ok(await rail.evaluate(e=>e.scrollWidth>e.clientWidth));
   await page.locator('.gallery-tools').getByRole('button',{name:'الصورة التالية'}).click();
   await page.waitForFunction(()=>Math.abs(document.querySelector('.preview-rail').scrollLeft)>0);
  }
  await cards.first().click();
  const modal=page.locator('.gallery-modal');
  assert.equal(await modal.isVisible(),true);
  await modal.locator('img').evaluate(e=>e.decode());
  assert.equal(await modal.locator('img').evaluate(e=>e.naturalWidth),941);
  const first=await modal.locator('img').getAttribute('src');
  await modal.getByRole('button',{name:'الصورة التالية'}).click();
  assert.notEqual(await modal.locator('img').getAttribute('src'),first);
  await page.keyboard.press('ArrowRight');
  assert.equal(await modal.locator('img').getAttribute('src'),first);
  await page.keyboard.press('Escape');
  await modal.waitFor({state:'detached'});
  await page.locator('#theme').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await page.locator('#language').click();
  assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
  assert.equal(await cards.count(),count);
  await cards.last().click();
  await page.locator('.gallery-modal img').evaluate(e=>e.decode());
  assert.equal(await page.locator('.gallery-modal-count').textContent(),count+' / '+count);
  await page.getByRole('button',{name:'Next image',exact:true}).last().click();
  assert.equal(await page.locator('.gallery-modal-count').textContent(),'1 / '+count);
  await page.getByRole('button',{name:'Close preview',exact:true}).click();
  await page.locator('.gallery-modal').waitFor({state:'detached'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('.brand').click();
  await page.waitForURL('**/#home');
  assert.equal(await cards.count(),0);
  for(const view of ['home','apps','app/cash','downloads/cash','downloads','updates']){
   await page.goto(base+'/#'+view);
   await page.waitForFunction(v=>document.querySelector('main').textContent.includes('v'+v),latest);
   const links=await page.locator('main a[href^="'+repo+'"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
   assert.ok(links.every(href=>href===latestUrl),'obsolete APK link on '+view);
   if(view!=='updates')assert.ok(links.length,'no latest APK link on '+view);
   assert.ok(!/v1\.0\.(?:8|9|11)\b/.test(await page.locator('main').textContent()),'obsolete version shown on '+view);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS gallery '+width+'px Arabic/English and light/dark');
 }
 const offline=await browser.newPage({viewport:{width:390,height:844}});
 await offline.route(url=>!url.href.startsWith(base),r=>r.request().url()===api?r.fulfill({status:503,body:'Unavailable'}):r.abort());
 const failure=offline.waitForResponse(r=>r.url()===api&&r.status()===503);
 await offline.goto(base+'/#app/cash');
 await failure;
 assert.equal(await offline.locator('main a[href^="'+repo+'"]').count(),0);
 assert.equal(await offline.locator('.detail-hero .green-download').count(),0);
 await offline.close();
 console.log('PASS latest stable only on every route, with no stale download on API failure');
}finally{await browser.close();server.close()}
