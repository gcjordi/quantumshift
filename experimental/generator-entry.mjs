import {generateProtectedPair} from './generator.mjs';
const $=id=>document.getElementById(id);
let result=null,busy=false;
function clear(){result=null;$('recovery').value='';$('pub').disabled=true;$('priv').disabled=true;$('status').textContent='';}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('clear').onclick=()=>{if(!busy)clear();};
$('algorithm').onchange=()=>{if(!busy)clear();};
$('generate').onclick=async()=>{
  if(busy)return;clear();busy=true;$('generate').disabled=true;$('algorithm').disabled=true;$('clear').disabled=true;
  $('status').textContent='Generating and protecting evaluation keys…';
  try{
    await new Promise(resolve=>setTimeout(resolve,30));
    result=await generateProtectedPair($('algorithm').value);
    $('recovery').value=result.recoveryCode;$('pub').disabled=false;$('priv').disabled=false;
    $('status').textContent='PASS — save the recovery code separately. Synthetic evaluation only.';
  }catch{clear();$('status').textContent='FAILED — no keys available.';}
  finally{busy=false;$('generate').disabled=false;$('algorithm').disabled=false;$('clear').disabled=false;}
};
$('pub').onclick=()=>{if(result)download(result.algorithm.toLowerCase()+'-public.pem',result.publicPem,'application/x-pem-file');};
$('priv').onclick=()=>{if(result)download(result.algorithm.toLowerCase()+'-private.pkcs8.age',result.protectedKey,'application/octet-stream');};
window.addEventListener('pagehide',clear);
clear();
