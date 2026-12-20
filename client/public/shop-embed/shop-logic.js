(function(root){
  'use strict';
  function restoreBag(stored, products){
    if(!Array.isArray(stored))return [];
    const map=new Map(products.map(p=>[p.id,p]));const bag=[];
    for(const row of stored.slice(0,100)){
      const p=map.get(row?.id);
      if(!p||!p.sizes.includes(row.size)||!Number.isInteger(row.qty)||row.qty<1||row.qty>9)continue;
      const existing=bag.find(i=>i.id===row.id&&i.size===row.size);
      if(existing)existing.qty=Math.min(9,existing.qty+row.qty);
      else bag.push({id:row.id,size:row.size,qty:row.qty});
    }
    return bag;
  }
  function availabilityRequest(bag,products,email){
    const map=new Map(products.map(p=>[p.id,p]));
    const lines=bag.map(i=>{const p=map.get(i.id);return `${p.code} / ${p.name} / ${p.color} / Size: ${i.size} / Quantity: ${i.qty}`;});
    const body=`Hello HELLA.RICH,\n\nPlease notify me if these pieces become available:\n\n${lines.join('\n')}\n\nMy email: ${email}\n\nThis is an availability request, not an order.\nThank you.`;
    return {body,href:`mailto:hello@hella.rich?subject=${encodeURIComponent('HELLA.RICH / Availability request')}&body=${encodeURIComponent(body)}`};
  }
  root.ShopLogic={restoreBag,availabilityRequest};
})(typeof window==='undefined'?globalThis:window);
