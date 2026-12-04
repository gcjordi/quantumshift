import {portableTrial} from './portable.mjs';
const out=document.getElementById('out');
document.getElementById('run').addEventListener('click',()=>{
  out.textContent='';
  try{
    const results=['ML-KEM-768','ML-DSA-65'].map(portableTrial);
    out.textContent=JSON.stringify(results);
    out.dataset.status='passed';
  }catch{out.textContent='FAILED';out.dataset.status='failed';}
});
