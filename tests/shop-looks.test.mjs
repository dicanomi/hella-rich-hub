import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={window:{}};
vm.createContext(context);
for(const file of ['products.js','looks.js','shop-logic.js'])vm.runInContext(fs.readFileSync(new URL(`../client/public/shop-embed/${file}`,import.meta.url),'utf8'),context);
const {PRODUCTS:products,LOOKS:looks,ShopLogic:logic}=context.window;
const selections=look=>Object.fromEntries(look.itemIds.map(id=>[id,products.find(p=>p.id===id).sizes[1]||products.find(p=>p.id===id).sizes[0]]));
const add=(bag,look=looks[0])=>logic.addLook(bag,look,selections(look),products);
const price=bag=>logic.priceBag(bag,products,looks,10);

test('six looks each contain a top, jacket, trousers and footwear',()=>{
  assert.equal(looks.length,6);
  for(const look of looks){
    assert.ok(look.itemIds.length>=4);assert.equal(new Set(look.itemIds).size,look.itemIds.length);
    const items=look.itemIds.map(id=>products.find(p=>p.id===id));
    assert.ok(['Tops','Knitwear'].includes(items[0].category));
    assert.equal(items[1].category,'Outerwear');assert.equal(items[2].category,'Trousers');assert.equal(items[3].category,'Footwear');
  }
});

test('adding a look requires valid sizes for every garment and accessory and is atomic at quantity limits',()=>{
  const original=[];
  assert.throws(()=>logic.addLook(original,looks[0],{},products),/Choose a size/);assert.equal(original.length,0);
  const full=add([]);full[3].qty=9;const snapshot=JSON.stringify(full);
  assert.throws(()=>add(full),/already has 9/);assert.equal(JSON.stringify(full),snapshot);
});

test('complete look saves exactly ten percent, including cents',()=>{
  const total=price(add([]));assert.equal(total.subtotalCents,81500);assert.equal(total.discountCents,8150);assert.equal(total.totalCents,73350);
});

test('removing one piece ends that set discount; extra individual items stay full price',()=>{
  const complete=add([]),partial=complete.filter(row=>row.id!=='61');assert.equal(price(partial).discountCents,0);
  const first=complete[0];complete.push({id:first.id,size:first.size,qty:1});
  assert.equal(price(complete).discountCents,8150);assert.equal(price(complete).totalCents,80350);
  assert.equal(add(complete).find(row=>row.id===first.id&&!row.lookId).qty,1);
});

test('only complete quantities qualify and separate looks cannot share one piece',()=>{
  const bag=add([]);bag[0].qty=2;assert.equal(price(bag).discountCents,8150);
  for(const row of bag)row.qty=2;assert.equal(price(bag).discountCents,16300);
  const both=add(add([],looks[3]),looks[5]);assert.equal(price(both).bundles.length,2);
  const missing=both.filter(row=>!(row.id==='107'&&row.lookId===looks[5].id));assert.equal(price(missing).bundles.length,1);
});

test('restore preserves valid look groups and old bags, but drops invalid group claims',()=>{
  const complete=add([]),restored=logic.restoreBag(JSON.parse(JSON.stringify(complete)),products,looks);
  assert.equal(price(restored).discountCents,8150);
  const old=[{id:'60',size:'M',qty:2}];assert.equal(JSON.stringify(logic.restoreBag(old,products,looks)),JSON.stringify(old));
  const fake=[{id:'60',size:'M',qty:1,lookId:'invented'},{id:'63',size:'42',qty:1,lookId:looks[0].id}];
  for(const row of logic.restoreBag(fake,products,looks))assert.equal(row.lookId,undefined);
});

test('availability request preserves look names, sizes and the discounted total',()=>{
  const request=logic.availabilityRequest(add([]),products,'test@example.com',looks,10);
  assert.match(request.body,/Look: Night shift/);assert.match(request.body,/Complete look savings \(10%\): \$81\.50/);assert.match(request.body,/Estimated collection total: \$733\.50/);assert.match(request.body,/not an order/);
});

test('visible hats and glasses are included in each complete look',()=>{const expected={'night-shift':['93'],'olive-layers':['94'],'late-exit':['99'],'white-noise':['62']};for(const [id,accessories] of Object.entries(expected)){const look=looks.find(l=>l.id===id);for(const accessory of accessories)assert.ok(look.itemIds.includes(accessory));const bag=add([],look);assert.equal(bag.length,look.itemIds.length);for(const accessory of accessories)assert.equal(bag.find(i=>i.id===accessory).size,'One size');}});
