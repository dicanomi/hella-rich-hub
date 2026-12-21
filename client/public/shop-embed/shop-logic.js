(function(root){
  'use strict';
  const key=row=>`${row.id}|${row.size}|${row.lookId||''}`;
  function restoreBag(stored,products,looks=[]){
    if(!Array.isArray(stored))return [];
    const map=new Map(products.map(p=>[p.id,p])),lookMap=new Map(looks.map(l=>[l.id,l])),bag=[];
    for(const row of stored.slice(0,100)){
      const p=map.get(row?.id);
      if(!p||!p.sizes.includes(row.size)||!Number.isInteger(row.qty)||row.qty<1||row.qty>9)continue;
      const item={id:row.id,size:row.size,qty:row.qty};
      if(lookMap.get(row.lookId)?.itemIds.includes(row.id))item.lookId=row.lookId;
      const existing=bag.find(i=>key(i)===key(item));
      if(existing)existing.qty=Math.min(9,existing.qty+item.qty);else bag.push(item);
    }
    return bag;
  }
  function addLook(bag,look,selections,products){
    const map=new Map(products.map(p=>[p.id,p]));
    if(!look||look.itemIds.length<4||new Set(look.itemIds).size!==look.itemIds.length)throw new Error('This look is unavailable.');
    for(const id of look.itemIds)if(!map.get(id)?.sizes.includes(selections[id]))throw new Error('Choose a size for every piece.');
    const next=bag.map(row=>({...row}));
    for(const id of look.itemIds){
      const item={id,size:selections[id],qty:1,lookId:look.id},existing=next.find(row=>key(row)===key(item));
      if(existing?.qty>=9)throw new Error('Your bag already has 9 of a piece in this size.');
      if(existing)existing.qty++;else next.push(item);
    }
    return next;
  }
  function priceBag(bag,products,looks=[],discountPercent=0){
    const map=new Map(products.map(p=>[p.id,p]));
    const cents=id=>Math.round((map.get(id)?.price||0)*100);
    const subtotalCents=bag.reduce((n,row)=>n+cents(row.id)*row.qty,0),bundles=[];
    const rate=Math.max(0,Math.min(100,Number(discountPercent)||0))/100;
    for(const look of looks){
      if(look.itemIds.length<4||new Set(look.itemIds).size!==look.itemIds.length||look.itemIds.some(id=>!map.has(id)))continue;
      const sets=Math.min(...look.itemIds.map(id=>bag.filter(row=>row.lookId===look.id&&row.id===id).reduce((n,row)=>n+row.qty,0)));
      if(sets>0)bundles.push({lookId:look.id,sets,discountCents:Math.round(look.itemIds.reduce((n,id)=>n+cents(id),0)*sets*rate)});
    }
    const discountCents=bundles.reduce((n,b)=>n+b.discountCents,0);
    return {subtotalCents,discountCents,totalCents:subtotalCents-discountCents,bundles};
  }
  function availabilityRequest(bag,products,email,looks=[],discountPercent=0){
    const map=new Map(products.map(p=>[p.id,p])),lookMap=new Map(looks.map(l=>[l.id,l]));
    const lines=bag.map(i=>{const p=map.get(i.id),look=lookMap.get(i.lookId);return `${p.code} / ${p.name} / ${p.color} / Size: ${i.size} / Quantity: ${i.qty}${look?` / Look: ${look.name}`:''}`;});
    const price=priceBag(bag,products,looks,discountPercent);
    const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
    const summary=price.discountCents?`\n\nCollection value: ${money(price.subtotalCents)}\nComplete look savings (${discountPercent}%): ${money(price.discountCents)}\nEstimated collection total: ${money(price.totalCents)}`:'';
    const body=`Hello HELLA.RICH,\n\nPlease notify me if these pieces become available:\n\n${lines.join('\n')}${summary}\n\nMy email: ${email}\n\nThis is an availability request, not an order.\nThank you.`;
    return {body,href:`mailto:hello@hella.rich?subject=${encodeURIComponent('HELLA.RICH / Availability request')}&body=${encodeURIComponent(body)}`};
  }
  root.ShopLogic={restoreBag,addLook,priceBag,availabilityRequest};
})(typeof window==='undefined'?globalThis:window);
