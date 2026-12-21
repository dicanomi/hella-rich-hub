(function(root){
  'use strict';
  const KEY='hella-rich-clothing-demo-bag-v2',LEGACY_KEY='hella-rich-clothing-demo-bag-v1',MAX_AGE=30*24*60*60*1000;
  function create(storage,now=Date.now){
    function clear(){try{storage.removeItem(KEY);storage.removeItem(LEGACY_KEY);return true;}catch{return false;}}
    function load(){
      try{
        // Undated legacy bags cannot be given a reliable retention deadline.
        storage.removeItem(LEGACY_KEY);
        const raw=storage.getItem(KEY);if(!raw)return [];
        const data=JSON.parse(raw),time=now();
        if(data?.version!==2||!Array.isArray(data.items)||!Number.isFinite(data.updatedAt)||!Number.isFinite(data.expiresAt)||data.updatedAt>time||data.expiresAt!==data.updatedAt+MAX_AGE||time>=data.expiresAt){clear();return [];}
        return data.items;
      }catch{clear();return [];}
    }
    function save(items){
      if(!items.length)return clear();
      try{const time=now();storage.setItem(KEY,JSON.stringify({version:2,updatedAt:time,expiresAt:time+MAX_AGE,items}));storage.removeItem(LEGACY_KEY);return true;}catch{return false;}
    }
    return {load,save,clear};
  }
  root.ShopBagStorage={create,KEY,LEGACY_KEY,MAX_AGE};
})(typeof window==='undefined'?globalThis:window);
