import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../client/public/shop-embed/bag-storage.js',import.meta.url),'utf8'),context);
const api=context.window.ShopBagStorage;
function fixture(){let time=1000000000;const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};return {data,bag:api.create(storage,()=>time),advance:n=>time+=n};}
const items=[{id:'93',size:'One size',qty:1,lookId:'night-shift'}];
test('bag visits do not extend retention and expiry is enforced at 30 days',()=>{const f=fixture();f.bag.save(items);const original=f.data.get(api.KEY);f.advance(api.MAX_AGE-1);assert.equal(JSON.stringify(f.bag.load()),JSON.stringify(items));assert.equal(f.data.get(api.KEY),original);f.advance(1);assert.equal(f.bag.load().length,0);assert.equal(f.data.has(api.KEY),false);});
test('changes renew retention and empty bags delete stored data',()=>{const f=fixture();f.bag.save(items);f.advance(10);f.bag.save([{...items[0],qty:2}]);const saved=JSON.parse(f.data.get(api.KEY));assert.equal(saved.expiresAt-saved.updatedAt,api.MAX_AGE);f.advance(api.MAX_AGE-1);assert.equal(f.bag.load()[0].qty,2);f.bag.save([]);assert.equal(f.data.has(api.KEY),false);});
test('undated legacy bags are deleted rather than assigned a fresh lifetime',()=>{const f=fixture();f.data.set(api.LEGACY_KEY,JSON.stringify(items));assert.equal(f.bag.load().length,0);assert.equal(f.data.has(api.LEGACY_KEY),false);assert.equal(f.data.has(api.KEY),false);});
test('malformed, future-dated and excessive-retention records are discarded',()=>{for(const value of ['broken',JSON.stringify({version:2,updatedAt:2000000000,expiresAt:2000000000+api.MAX_AGE,items}),JSON.stringify({version:2,updatedAt:1,expiresAt:9999999999999,items})]){const f=fixture();f.data.set(api.KEY,value);assert.equal(f.bag.load().length,0);assert.equal(f.data.has(api.KEY),false);}});
test('clear removes both formats and blocked storage does not prevent browsing',()=>{const f=fixture();f.bag.save(items);f.data.set(api.LEGACY_KEY,'[]');assert.equal(f.bag.clear(),true);assert.equal(f.data.size,0);const blocked=api.create({getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}});assert.equal(blocked.load().length,0);assert.equal(blocked.save(items),false);assert.equal(blocked.clear(),false);});
