import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=name=>fs.readFileSync(new URL(`../client/public/shop-embed/${name}`,import.meta.url),'utf8');
test('shop preview has no email intake or notification submission workflow',()=>{
 const html=read('index.html'),app=read('app.js');
 assert.doesNotMatch(html,/<input[^>]+type=["']email["']/i);
 assert.doesNotMatch(html,/notify-form|notify-request\.js|formspree\.io/i);
 assert.doesNotMatch(app,/ShopNotify|fetch\(|notify-form/);
 assert.match(html,/Checkout unavailable/);
 assert.match(html,/disabled[^>]*>Add to bag<\/button>/);
 assert.match(html,/disabled[^>]*>Add the look to bag<\/button>/);
 assert.doesNotMatch(app,/bag\.push\(|ShopLogic\.addLook\(/);
 assert.doesNotMatch(html,/Preview only|Design preview/i);
 assert.match(html,/<button[^>]+disabled[^>]*>Checkout unavailable<\/button>/);
});
test('legacy notification compatibility entry refuses submission without a network call',async()=>{
 let calls=0;const context={window:{},fetch(){calls++;throw Error('Network must not be used.')}};
 vm.runInNewContext(read('notify-request.js'),context);
 await assert.rejects(context.window.ShopNotify.send('test@example.com','test'),/disabled/);
 assert.equal(calls,0);
});
test('public shop policies describe preview-only scope without a personal legal name',()=>{
 for(const slug of ['customer-care','terms','privacy','cookies']){
  const html=fs.readFileSync(new URL(`../client/public/shop/${slug}/index.html`,import.meta.url),'utf8');
  assert.doesNotMatch(html,/Jeffrey Willis/);
  assert.match(html,/preview/i);
 }
 const terms=fs.readFileSync(new URL('../client/public/shop/terms/index.html',import.meta.url),'utf8');
 assert.match(terms,/project by JMW/);assert.match(terms,/Nothing is offered for sale/);
});
