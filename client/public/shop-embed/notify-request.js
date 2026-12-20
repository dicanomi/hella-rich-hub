/* Uses the same Formspree inbox as the site contact form. */
(function(root){
  'use strict';
  async function send(email,message){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch('https://formspree.io/f/xkoezagn',{
        method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({email,message,subject:'HELLA.RICH / Availability request',_subject:'HELLA.RICH / Availability request',source:'Shop availability request'}),signal:controller.signal
      });
      const data=await response.json().catch(()=>null);
      if(!response.ok||!data||data.ok===false||data.errors?.length)throw new Error('Request was not accepted.');
      return true;
    }finally{clearTimeout(timeout);}
  }
  root.ShopNotify={send};
})(typeof window==='undefined'?globalThis:window);
