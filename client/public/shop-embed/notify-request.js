/* Retired compatibility entry: the shop preview does not accept availability requests. */
(function(root){
  'use strict';
  root.ShopNotify={send:async function(){throw new Error('Availability requests are disabled for this shop preview.');}};
})(typeof window==='undefined'?globalThis:window);
