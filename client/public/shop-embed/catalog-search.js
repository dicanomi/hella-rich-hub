(function(root){
  'use strict';
  const normalize=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function distance(a,b){
    let row=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=0;i<a.length;i++){
      const next=[i+1];
      for(let j=0;j<b.length;j++)next[j+1]=Math.min(next[j]+1,row[j+1]+1,row[j]+(a[i]===b[j]?0:1));
      row=next;
    }
    return row[b.length];
  }
  function rank(product,query){
    const name=normalize(product.name),words=name.split(/\s+/);
    if(name.startsWith(query))return 0;
    if(words.some(word=>word.startsWith(query)))return 1;
    if(name.includes(query))return 2;
    return 3+Math.min(...words.map(word=>distance(query.slice(0,80),word)));
  }
  function select(all,scope,value){
    const query=normalize(value);
    const matches=scope.filter(p=>normalize(`${p.name} ${p.category} ${p.color} ${p.code}`).includes(query));
    if(matches.length)return {items:query?matches.toSorted((a,b)=>rank(a,query)-rank(b,query)):matches,suggested:false};
    const pool=scope.length?scope:all;
    const choice=query?pool.toSorted((a,b)=>rank(a,query)-rank(b,query))[0]:pool[0];
    return {items:choice?[choice]:[],suggested:Boolean(choice)};
  }
  root.ShopSearch={select};
})(typeof window==='undefined'?globalThis:window);
