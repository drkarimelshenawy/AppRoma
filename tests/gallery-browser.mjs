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
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(url=>!url.href.startsWith(base),r=>r.abort());
  await page.goto(base+'/#app/cash');
  const cards=page.locator('.gallery-card'),count=await cards.count();
  assert.equal(count,7);
  assert.equal(await page.locator('.gallery-modal').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  assert.equal(await page.locator('.detail-hero .green-download').getAttribute('href'),'https://github.com/drkarimelshenawy/CashTracker/releases/download/v1.0.8/CashTracker-1.0.8.apk');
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
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS gallery '+width+'px Arabic/English and light/dark');
 }
}finally{await browser.close();server.close()}
