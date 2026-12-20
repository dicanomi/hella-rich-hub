(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const products = window.PRODUCTS;
  const productMap = new Map(products.map(p => [p.id, p]));
  const currency = value => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(value)?0:2,maximumFractionDigits:2}).format(value);
  const looks=window.LOOKS||[],discountPercent=window.LOOK_DISCOUNT_PERCENT||0;
  const lookMap=new Map(looks.map(look=>[look.id,look]));
  let activeLook=null;
  const STORAGE = 'hella-rich-clothing-demo-bag-v1';
  let category = 'All', activeProduct = null, columns = 4;
  let bag = [];
  try {
    bag = ShopLogic.restoreBag(JSON.parse(localStorage.getItem(STORAGE) || '[]'),products,looks);
  } catch { /* Storage can be unavailable; the shopping session still works. */ }
  const el = (tag, cls, text) => { const node=document.createElement(tag); if(cls)node.className=cls; if(text!==undefined)node.textContent=text; return node; };
  const button = (text, label, action, cls) => {const b=el('button',cls,text); b.type='button'; if(label)b.setAttribute('aria-label',label); b.addEventListener('click',action); return b;};
  const dialogs = [...document.querySelectorAll('dialog')];
  const openDialog = dialog => { dialogs.forEach(d=>{if(d.open)d.close();}); dialog.showModal(); dialog.scrollTop=0; };
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
  dialogs.forEach(d=>d.addEventListener('click',event=>{if(event.target!==d)return;const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();}));

  document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('.garment-turntable').forEach(v=>{v.pause();v.parentElement.classList.remove('is-playing');});if(document.hidden)$('look-player').pause();});
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function attachTurntable(card,imageBox,src,footwear=false){
    const video=el('video','garment-turntable');
    video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';
    video.setAttribute('aria-hidden','true');
    if(footwear)video.style.objectPosition='50% 100%';
    const stop=()=>{imageBox.classList.remove('is-playing');video.pause();};
    const start=()=>{
      if(reduceMotion.matches)return;
      if(!video.src)video.src=src;
      video.play().then(()=>{
        if(card.matches(':hover, :focus-visible')&&!reduceMotion.matches)imageBox.classList.add('is-playing');
        else stop();
      }).catch(stop);
    };
    video.addEventListener('error',stop);
    card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')start();});
    card.addEventListener('pointerleave',stop);
    card.addEventListener('focus',start);card.addEventListener('blur',stop);
    const observer=new IntersectionObserver((entries,observer)=>{
      if(!card.isConnected){stop();observer.disconnect();}
      else if(!entries[0].isIntersecting)stop();
    });
    observer.observe(card);
    card.stopTurntable=()=>{stop();observer.disconnect();};
    imageBox.append(video);
  }

  let searchChoice=products[0],searchFallback=false;
  const searchArea=$('search').closest('.search-area');
  function hideSearchSuggestion(){
    $('search-suggestion').hidden=true;
    $('search-suggestion').querySelector('button')?.stopTurntable?.();
  }
  function renderSearchSuggestion(){
    const host=$('search-suggestion');
    host.querySelector('button')?.stopTurntable?.();host.replaceChildren();
    if(!searchChoice){host.hidden=true;return;}
    const p=searchChoice;
    const card=button('',`View ${p.name}, ${p.color}, ${currency(p.price)}`,()=>{hideSearchSuggestion();openProduct(p);},'search-suggestion-item');
    const imageBox=el('div','product-image search-suggestion-image');
    const img=el('img');img.src=p.thumb;img.alt=p.name;img.width=64;img.height=80;imageBox.append(img);
    if(window.GARMENT_HOVERS?.[p.id]?.src)attachTurntable(card,imageBox,window.GARMENT_HOVERS[p.id].src,p.category==='Footwear');
    const copy=el('span','search-suggestion-copy');copy.append(el('span','search-suggestion-label',searchFallback?'No exact match · Try this piece':'Explore this piece'),el('span','search-suggestion-name',p.name),el('span','search-suggestion-meta',`${p.color} / ${currency(p.price)}`));card.append(imageBox,copy);host.append(card);
    host.hidden=!searchArea.contains(document.activeElement);
  }
  $('search').addEventListener('focus',renderSearchSuggestion);
  searchArea.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!searchArea.contains(document.activeElement))hideSearchSuggestion();}));
  $('search').addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'&&!$('search-suggestion').hidden){event.preventDefault();$('search-suggestion').querySelector('button')?.focus();}
    if(event.key==='Enter'&&searchChoice){event.preventDefault();hideSearchSuggestion();openProduct(searchChoice);}
    if(event.key==='Escape')hideSearchSuggestion();
  });
  $('search-suggestion').addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();$('search').focus();hideSearchSuggestion();}});

  function renderCatalog() {
    const q=$('search').value.trim().toLowerCase();
    const casting=$('casting-filter').value;
    const scope=products.filter(p=>(category==='All'||p.category===category)&&(casting==='all'||window.GARMENT_HOVERS?.[p.id]?.casting===casting));
    const selection=ShopSearch.select(products,scope,q);
    let list=selection.items;
    const sort=$('sort').value;
    if(sort==='price-low')list.sort((a,b)=>a.price-b.price);
    if(sort==='price-high')list.sort((a,b)=>b.price-a.price);
    if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
    const fragment=document.createDocumentFragment();
    list.forEach((p,i)=>{
      const card=button('',`${p.name}, ${p.color}, ${currency(p.price)}. View product.`,()=>openProduct(p),'product-card');
      const imageBox=el('div','product-image');
      const img=el('img'); img.src=p.thumb;img.alt=`${p.color} ${p.name}`;img.width=640;img.height=800;img.loading=i<4?'eager':'lazy';img.decoding='async';if(i===0)img.fetchPriority='high';imageBox.append(img);
      if(window.GARMENT_HOVERS?.[p.id]?.src) attachTurntable(card,imageBox,window.GARMENT_HOVERS[p.id].src,p.category==='Footwear');
      const caption=el('div','card-caption');const name=el('span','product-name',p.name);caption.append(name,el('span','product-price',currency(p.price)));
      card.append(imageBox,caption,el('span','product-category',p.color));fragment.append(card);
    });
    $('product-grid').querySelectorAll('.product-card').forEach(c=>c.stopTurntable?.());
    $('product-grid').replaceChildren(fragment);
    $('results-count').textContent=selection.suggested?'No exact matches · 1 suggested piece':`${list.length} ${list.length===1?'piece':'pieces'}${category==='All'?'':` / ${category}`}`;
    searchChoice=list[0];searchFallback=selection.suggested;renderSearchSuggestion();
    $('empty-results').hidden=list.length!==0;
    $('clear-filters').disabled=category==='All'&&!q&&sort==='collection'&&casting==='all';
    document.querySelectorAll('#categories button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
  }
  function resetFilters(){category='All';$('casting-filter').value='all';$('search').value='';$('sort').value='collection';renderCatalog();}
  ['All',...new Set(products.map(p=>p.category))].forEach(c=>{const b=button(c,null,()=>{category=c;renderCatalog();});b.dataset.category=c;b.setAttribute('aria-pressed',String(c==='All'));$('categories').append(b);});
  $('casting-filter').addEventListener('change',renderCatalog);
  $('search').addEventListener('input',renderCatalog);$('sort').addEventListener('change',renderCatalog);
  $('clear-filters').addEventListener('click',resetFilters);$('empty-reset').addEventListener('click',resetFilters);
  $('filters-toggle').addEventListener('click',()=>{const isOpen=$('filters-toggle').getAttribute('aria-expanded')==='true';$('filters-toggle').setAttribute('aria-expanded',String(!isOpen));$('filters').hidden=isOpen;$('filters-toggle').querySelector('span').textContent=isOpen?'+':'−';});
  function setColumns(n){columns=Math.max(2,Math.min(5,n));$('product-grid').style.setProperty('--columns',columns);$('density-less').disabled=columns===2;$('density-more').disabled=columns===5;}
  $('density-less').addEventListener('click',()=>setColumns(columns-1));$('density-more').addEventListener('click',()=>setColumns(columns+1));

  const detailSurface=$('detail-image').parentElement;
  const detailVideo=el('video','detail-turntable');
  detailVideo.muted=true;detailVideo.loop=true;detailVideo.playsInline=true;detailVideo.preload='none';detailVideo.setAttribute('aria-hidden','true');detailSurface.append(detailVideo);
  detailSurface.tabIndex=0;detailSurface.setAttribute('role','button');detailSurface.setAttribute('aria-label','Animate product image');detailSurface.setAttribute('aria-pressed','false');
  let detailRequest=0;
  const stopDetail=()=>{detailRequest++;detailVideo.pause();detailSurface.classList.remove('is-playing');detailSurface.setAttribute('aria-pressed','false');};
  const startDetail=()=>{
    const src=activeProduct&&window.GARMENT_HOVERS?.[activeProduct.id]?.src;if(!src||reduceMotion.matches)return;
    if(detailVideo.getAttribute('src')!==src)detailVideo.src=src;
    detailVideo.style.objectPosition=activeProduct.category==='Footwear'?'50% 100%':'50% 35%';
    const request=++detailRequest;
    detailVideo.play().then(()=>{if(request!==detailRequest)return;if($('product-dialog').open&&!detailVideo.paused){detailSurface.classList.add('is-playing');detailSurface.setAttribute('aria-pressed','true');}else stopDetail();}).catch(()=>{if(request===detailRequest)stopDetail();});
  };
  detailSurface.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')startDetail();});detailSurface.addEventListener('pointerleave',stopDetail);
  detailSurface.addEventListener('focus',startDetail);detailSurface.addEventListener('blur',stopDetail);
  detailSurface.addEventListener('click',()=>{if(detailVideo.paused)startDetail();else stopDetail();});
  detailSurface.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();if(detailVideo.paused)startDetail();else stopDetail();}});
  detailVideo.addEventListener('error',stopDetail);$('product-dialog').addEventListener('close',stopDetail);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDetail();});

  function openProduct(p){
    stopDetail();activeProduct=p;detailSurface.setAttribute('aria-label',`Animate ${p.name} image`);$('product-title').textContent=p.name;$('product-code').textContent=p.code;$('product-price').textContent=currency(p.price);$('product-description').textContent=p.description;$('product-color').textContent=p.color;
    const detailImage=$('detail-image');detailImage.hidden=true;
    detailImage.onload=()=>{detailImage.hidden=false;};detailImage.onerror=()=>{detailImage.hidden=false;};
    detailImage.src=p.image;detailImage.alt=`${p.color} ${p.name}, HELLA.RICH`;
    if(detailImage.complete&&detailImage.naturalWidth)detailImage.hidden=false;
    $('size-error').textContent='';$('add-form').reset();$('sizes').replaceChildren();
    p.sizes.forEach(size=>{const label=el('label');const input=el('input');input.type='radio';input.name='size';input.value=size;input.setAttribute('aria-label',`Size ${size}`);input.addEventListener('change',()=>{$('size-error').textContent='';});label.append(input,el('span',null,size));$('sizes').append(label);});
    $('size-note').textContent=p.category==='Footwear'?'EU sizing.':p.category==='Trousers'?'Waist sizing.':p.sizes.length===1?'One size.':`Sizes ${p.sizes.join(' / ')}.`;
    if(p.sizes.length===1)$('sizes').querySelector('input').checked=true;
    $('product-dialog').querySelector('details').open=false;
    openDialog($('product-dialog'));
  }
  $('add-form').addEventListener('submit',event=>{
    event.preventDefault();const size=new FormData(event.currentTarget).get('size');
    if(!activeProduct||!activeProduct.sizes.includes(size)){$('size-error').textContent='Choose a size to add this piece.';$('sizes').querySelector('input')?.focus();return;}
    const existing=bag.find(i=>i.id===activeProduct.id&&i.size===size&&!i.lookId);
    if(existing){if(existing.qty>=9){$('size-error').textContent='Your bag already has 9 of this piece in this size.';return;}existing.qty++;}
    else bag.push({id:activeProduct.id,size,qty:1});
    saveBag();openBag();
  });
  function saveBag(){try{localStorage.setItem(STORAGE,JSON.stringify(bag));}catch{} updateBagCount();}
  function updateBagCount(){const count=bag.reduce((n,i)=>n+i.qty,0);$('bag-count').textContent=`(${count})`;$('bag-heading-count').textContent=`(${count})`;}
  function renderBag(){
    const focused=$('bag-items').contains(document.activeElement)?document.activeElement.getAttribute('aria-label'):null;
    const fragment=document.createDocumentFragment();
    bag.forEach(item=>{
      const p=productMap.get(item.id);const row=el('article','bag-item');const box=el('div','bag-item-image product-image');box.tabIndex=0;box.setAttribute('role','img');box.setAttribute('aria-label',`Preview ${p.name} in motion`);const img=el('img');img.src=p.thumb;img.alt=p.name;img.width=92;img.height=115;box.append(img);if(window.GARMENT_HOVERS?.[p.id]?.src)attachTurntable(box,box,window.GARMENT_HOVERS[p.id].src,p.category==='Footwear');
      const copy=el('div');const titleButton=button(p.name,`View ${p.name}`,()=>openProduct(p));const heading=el('h3');heading.append(titleButton);copy.append(heading,el('p','item-meta',`${p.color} / ${item.size==='One size'?'One size':`Size ${item.size}`}`),el('p','item-status','Sold out'));
      if(item.lookId&&lookMap.has(item.lookId))copy.append(el('p','bag-look-label',`Look: ${lookMap.get(item.lookId).name}`));
      const bottom=el('div','bag-item-bottom');const qty=el('div','quantity');
      const adjust=delta=>{const index=bag.indexOf(item);item.qty+=delta;if(item.qty<=0)bag.splice(index,1);saveBag();renderBag();};
      const minus=button('−',`Decrease quantity of ${p.name}, size ${item.size}`,()=>adjust(-1));const plus=button('+',`Increase quantity of ${p.name}, size ${item.size}`,()=>adjust(1));plus.disabled=item.qty>=9;
      qty.append(minus,el('span',null,String(item.qty)),plus);
      bottom.append(qty,button('Remove',`Remove ${p.name}, size ${item.size}`,()=>{bag.splice(bag.indexOf(item),1);saveBag();renderBag();},'remove-item'),el('span','item-price',currency(p.price*item.qty)));
      copy.append(bottom);row.append(box,copy);fragment.append(row);
    });
    $('bag-items').querySelectorAll('.bag-item-image').forEach(box=>box.stopTurntable?.());
    $('bag-items').replaceChildren(fragment);$('bag-empty').hidden=bag.length>0;$('bag-summary').hidden=bag.length===0;
    const price=ShopLogic.priceBag(bag,products,looks,discountPercent);
    $('bag-subtotal').textContent=currency(price.subtotalCents/100);
    $('bag-total').textContent=currency(price.totalCents/100);
    $('bag-discount').textContent=`−${currency(price.discountCents/100)}`;
    $('bag-look-savings').hidden=price.discountCents===0;
    if(!notifyPending){notifyButton.disabled=false;notifyButton.textContent='Notify me';$('notify-status').textContent='';}$('email-fallback').hidden=true;$('request-fallback').hidden=true;updateBagCount();
    if(focused){
      const next=[...$('bag-items').querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===focused&&!b.disabled);
      (next||$('bag-dialog').querySelector('[data-close]')).focus();
    }
  }
  function lookPrice(look){
    return ShopLogic.priceBag(look.itemIds.map(id=>({id,qty:1,lookId:look.id})),products,looks,discountPercent);
  }
  function fillLookPrice(host,look){
    const price=lookPrice(look);host.replaceChildren(el('del',null,currency(price.subtotalCents/100)),el('span',null,currency(price.totalCents/100)));
  }
  function renderLooks(){
    const host=$('looks-grid');
    for(const look of looks){
      const card=el('article','look-card'),preview=button('',`View the ${look.name} complete look`,()=>openLook(look),'look-preview');
      const imageBox=el('div','product-image look-image'),poster=el('img');poster.src=look.poster;poster.alt=`${look.name}: ${look.itemIds.map(id=>productMap.get(id).name).join(', ')}`;poster.width=540;poster.height=720;poster.loading='lazy';poster.decoding='async';imageBox.append(poster);attachTurntable(preview,imageBox,look.video);
      preview.append(imageBox);const caption=el('div','look-caption'),title=el('h3',null,look.name),price=el('div','look-prices');fillLookPrice(price,look);caption.append(title,price);
      card.append(preview,caption,el('p','look-description',look.description),el('p','look-piece-count','4 pieces / 10% off'),button('Shop the look',`Choose sizes for ${look.name}`,()=>openLook(look),'look-shop'));host.append(card);
    }
  }
  function openLook(look){
    activeLook=look;$('look-title').textContent=look.name;$('look-code').textContent=look.code;$('look-description').textContent=look.description;fillLookPrice($('look-price'),look);$('look-error').textContent='';
    const host=$('look-pieces');host.querySelectorAll('.look-piece-image').forEach(box=>box.stopTurntable?.());host.replaceChildren();
    for(const id of look.itemIds){
      const p=productMap.get(id),row=el('div','look-piece'),imageBox=el('div','product-image look-piece-image');imageBox.tabIndex=0;imageBox.setAttribute('role','img');imageBox.setAttribute('aria-label',`Preview ${p.name} in motion`);
      const img=el('img');img.src=p.thumb;img.alt='';img.width=60;img.height=76;imageBox.append(img);if(window.GARMENT_HOVERS?.[id]?.src)attachTurntable(imageBox,imageBox,window.GARMENT_HOVERS[id].src,p.category==='Footwear');
      const copy=el('div','look-piece-copy'),name=el('p',null,p.name),detail=el('p','look-piece-meta',`${p.color} / ${currency(p.price)}`),label=el('label','sr-only',`Size for ${p.name}`),select=el('select');select.id=`look-size-${id}`;select.name=id;select.required=true;label.htmlFor=select.id;const empty=el('option',null,'Choose size');empty.value='';select.append(empty);
      for(const size of p.sizes){const option=el('option',null,p.category==='Footwear'?`EU ${size}`:p.category==='Trousers'?`Waist ${size}`:size);option.value=size;select.append(option);}
      select.addEventListener('change',()=>{$('look-error').textContent='';});copy.append(name,detail,label,select);row.append(imageBox,copy);host.append(row);
    }
    const player=$('look-player');player.pause();player.poster=look.poster;player.src=look.video;player.load();openDialog($('look-dialog'));if(!reduceMotion.matches)player.play().catch(()=>{});
  }
  $('look-playback').addEventListener('click',()=>{const player=$('look-player');if(player.paused)player.play().catch(()=>{});else player.pause();});
  for(const event of ['play','pause'])$('look-player').addEventListener(event,()=>{const paused=$('look-player').paused;$('look-playback').textContent=paused?'Play':'Pause';$('look-playback').setAttribute('aria-label',`${paused?'Play':'Pause'} outfit video`);});
  $('look-dialog').addEventListener('close',()=>{$('look-player').pause();$('look-pieces').querySelectorAll('.garment-turntable').forEach(v=>{v.pause();v.parentElement.classList.remove('is-playing');});});
  $('look-form').addEventListener('submit',event=>{
    event.preventDefault();if(!activeLook)return;const selections=Object.fromEntries(new FormData(event.currentTarget));
    try{bag=ShopLogic.addLook(bag,activeLook,selections,products);saveBag();openBag();}
    catch(error){$('look-error').textContent=error.message;const missing=[...$('look-pieces').querySelectorAll('select')].find(select=>!select.value);missing?.focus();}
  });

  function openBag(){renderBag();openDialog($('bag-dialog'));}
  $('bag-open').addEventListener('click',openBag);
  let notifyPending=false;
  const notifyButton=$('notify-form').querySelector('button[type="submit"]');
  $('notify-email').addEventListener('input',()=>{if(!notifyPending){notifyButton.disabled=false;notifyButton.textContent='Notify me';$('notify-status').textContent='';}});
  $('notify-form').addEventListener('submit',async event=>{
    event.preventDefault();if(!bag.length||notifyPending)return;
    const email=$('notify-email').value.trim();if(!$('notify-email').reportValidity())return;
    const {href,body}=ShopLogic.availabilityRequest(bag,products,email,looks,discountPercent);
    const snapshot=JSON.stringify(bag);
    notifyPending=true;notifyButton.disabled=true;notifyButton.textContent='Sending…';
    $('notify-email').readOnly=true;$('notify-form').setAttribute('aria-busy','true');
    $('email-fallback').hidden=true;$('request-fallback').hidden=true;$('notify-status').textContent='';
    try{
      await ShopNotify.send(email,body);
      $('notify-status').textContent='Request received. We’ll email you if these pieces become available.';
      notifyButton.textContent='Request received';
      if(JSON.stringify(bag)!==snapshot){notifyButton.disabled=false;notifyButton.textContent='Notify me';$('notify-status').textContent='Your previous selection was received. Submit again for your updated bag.';}
    }catch{
      $('notify-status').textContent='We couldn’t confirm your request. Please try again, or email it to us below.';
      $('email-fallback').href=href;$('email-fallback').hidden=false;
      $('request-body').value=body;$('request-fallback').hidden=false;
      notifyButton.disabled=false;notifyButton.textContent='Try again';
    }finally{
      notifyPending=false;$('notify-email').readOnly=false;$('notify-form').removeAttribute('aria-busy');
    }
  });
  $('about-open').addEventListener('click',()=>openDialog($('about-dialog')));$('footer-about').addEventListener('click',()=>openDialog($('about-dialog')));
  renderCatalog();renderLooks();updateBagCount();
})();
