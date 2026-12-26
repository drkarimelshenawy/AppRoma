const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../site');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'apps.js'),'utf8'),context);
const catalog=context.window.APPROMA_APPS;

test('authorized cash previews have a local original, thumbnail and bilingual labels',()=>{
 const cash=catalog.find(a=>a.id==='cash');
 assert.ok(cash.screenshots.length===7);
 const names=new Set();
 for(const item of cash.screenshots){
  for(const value of [item.src,item.thumb]){
   assert.match(value,/^assets\/previews\/cash\/[\w-]+\.webp$/);
   assert.ok(!names.has(value));names.add(value);
   const bytes=fs.readFileSync(path.join(root,value));
   assert.equal(bytes.subarray(0,4).toString(),'RIFF');
   assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  }
  assert.ok(item.alt.ar.trim()&&item.alt.en.trim());
  assert.ok(fs.statSync(path.join(root,item.thumb)).size<fs.statSync(path.join(root,item.src)).size);
 }
 assert.equal(catalog.filter(a=>a.visible!==false).length,1);
});
