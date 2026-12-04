import {clearAnalyzerSession} from './analyzer-entry.mjs';
import {generateProtectedPair} from './generator.mjs';
import {signFile,verifyFile} from './file-signature.mjs';
import {generateFileIdentity,encryptFile,decryptFile} from './age-protection/file-encryption.mjs';
const $=id=>document.getElementById(id);
const words={
en:['Protected key generation','Evaluation only. Select the key profile for its intended purpose. File encryption requires a separate hybrid age identity.','Key profile','Generate evaluation keys','Recovery code (save separately)','Show / hide','Download public key','Download encrypted private key','File protection','Maximum original file size: 8 MiB. No external uploads by the application.','Operation','Sign · ML-DSA-65','Verify · ML-DSA-65','Encrypt · hybrid age','Decrypt · hybrid age','Local file','Public key / hybrid recipient file','Protected private key / identity file','64-character recovery code','Detached signature file','Run operation','Download result','Signature validity does not establish identity. Verify recipients and public keys independently.','Clear all results and inputs','Experimental. Do not use production material. Clearing the UI is not guaranteed memory erasure. No recovery service.','Working…','Keys generated. Save the recovery code separately.','Operation successful.','Signature valid.','Signature invalid.','Operation failed. Check input, profile, code and device resources.'],
ca:['Generació de claus protegides','Només avaluació. Selecciona el perfil segons la finalitat. El xifratge de fitxers requereix una identitat age híbrida separada.','Perfil de clau','Genera claus de prova','Codi de recuperació (desa’l per separat)','Mostra / amaga','Descarrega clau pública','Descarrega clau privada xifrada','Protecció de fitxers','Mida màxima del fitxer original: 8 MiB. L’aplicació no envia fitxers externament.','Operació','Signa · ML-DSA-65','Verifica · ML-DSA-65','Xifra · age híbrid','Desxifra · age híbrid','Fitxer local','Fitxer de clau pública / destinatari híbrid','Fitxer de clau privada / identitat protegida','Codi de recuperació de 64 caràcters','Fitxer de signatura separada','Executa operació','Descarrega resultat','Una signatura vàlida no acredita la identitat. Verifica destinataris i claus públiques independentment.','Neteja tots els resultats i entrades','Experimental. No utilitzis material de producció. Netejar la interfície no garanteix l’esborrament de memòria. No hi ha servei de recuperació.','Processant…','Claus generades. Desa el codi de recuperació per separat.','Operació correcta.','Signatura vàlida.','Signatura no vàlida.','Operació fallida. Revisa l’entrada, el perfil, el codi i els recursos del dispositiu.'],
es:['Generación de claves protegidas','Solo evaluación. Selecciona el perfil según la finalidad. El cifrado de archivos requiere una identidad age híbrida separada.','Perfil de clave','Generar claves de prueba','Código de recuperación (guardar por separado)','Mostrar / ocultar','Descargar clave pública','Descargar clave privada cifrada','Protección de archivos','Tamaño máximo del archivo original: 8 MiB. La aplicación no envía archivos externamente.','Operación','Firmar · ML-DSA-65','Verificar · ML-DSA-65','Cifrar · age híbrido','Descifrar · age híbrido','Archivo local','Archivo de clave pública / destinatario híbrido','Archivo de clave privada / identidad protegida','Código de recuperación de 64 caracteres','Archivo de firma separada','Ejecutar operación','Descargar resultado','Una firma válida no acredita la identidad. Verifica destinatarios y claves públicas independientemente.','Limpiar todos los resultados y entradas','Experimental. No uses material de producción. Limpiar la interfaz no garantiza el borrado de memoria. No hay servicio de recuperación.','Procesando…','Claves generadas. Guarda el código de recuperación por separado.','Operación correcta.','Firma válida.','Firma no válida.','Operación fallida. Revisa la entrada, el perfil, el código y los recursos del dispositivo.']
};
const labels='keys keyhint profile generate recovery reveal public private files filehint operation sign verify encrypt decrypt document publicinput privateinput code signature execute download trust clear limitations working generated success valid invalid failed'.split(' ');
const t=k=>words[$('language').value][labels.indexOf(k)];
let pair=null,output=null,busy=false,keyState='',fileState='',epoch=0;
function render(){
  document.querySelectorAll('[data-t]').forEach(x=>{const label=t(x.dataset.t);if(x.textContent!==label)x.textContent=label;});
  $('key-status').textContent=keyState?t(keyState):'';
  $('file-status').textContent=fileState?t(fileState):'';
  $('get-public').disabled=busy||!pair;
  $('get-private').disabled=busy||!pair;
  $('get-output').disabled=busy||!output;
  for(const id of ['generate','keytype','operation','execute','document','public-input','private-input','code-input','signature-input','clear-all','reveal'])$(id).disabled=busy;
  const op=$('operation').value;
  $('public-group').hidden=!['verify','encrypt'].includes(op);
  $('private-group').hidden=!['sign','decrypt'].includes(op);
  $('signature-group').hidden=op!=='verify';
}
function clearPair(){pair?.priv?.fill?.(0);pair=null;keyState='';$('recovery').value='';$('recovery').type='password';}
function clearOutput(){output?.data?.fill?.(0);output=null;fileState='';}
function clearFiles(){clearOutput();for(const id of ['document','public-input','private-input','signature-input','code-input'])$(id).value='';}
function clearAll(){epoch++;clearPair();clearFiles();clearAnalyzerSession();render();}
function download(name,data){const u=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function bytes(id,max){const f=$(id).files[0];if(!f||f.size>max)throw Error('SIZE');return new Uint8Array(await f.arrayBuffer());}
const txt=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
$('language').addEventListener('change',render);
$('keytype').onchange=()=>{clearPair();render();};
$('operation').onchange=()=>{clearFiles();render();};
for(const id of ['document','public-input','private-input','signature-input'])$(id).onchange=()=>{if(!busy){clearOutput();render();}};
// Invalidate on editing, not on password-field blur during the Execute click.
$('code-input').oninput=()=>{if(!busy){clearOutput();render();}};
$('reveal').onclick=()=>{$('recovery').type=$('recovery').type==='password'?'text':'password';};
$('clear-all').onclick=clearAll;
$('generate').onclick=async()=>{
 if(busy)return;clearPair();busy=true;keyState='working';const e=++epoch;render();
 try{const type=$('keytype').value;
   await new Promise(r=>setTimeout(r,25));
   const p=type==='hybrid'?await generateFileIdentity():await generateProtectedPair(type);
   if(e!==epoch){(p.protectedIdentity??p.protectedKey)?.fill?.(0);return;}
   pair=type==='hybrid'?{pub:p.recipient+'\n',priv:p.protectedIdentity,name:'age-hybrid',hybrid:true,code:p.recoveryCode}:{pub:p.publicPem,priv:p.protectedKey,name:p.algorithm.toLowerCase(),hybrid:false,code:p.recoveryCode};
   $('recovery').value=pair.code;keyState='generated';
 }catch{if(e===epoch){clearPair();keyState='failed';}}
 finally{busy=false;render();}
};
$('get-public').onclick=()=>{if(pair&&!busy)download(pair.name+(pair.hybrid?'-recipient.txt':'-public.pem'),pair.pub);};
$('get-private').onclick=()=>{if(pair&&!busy)download(pair.name+(pair.hybrid?'-identity.age':'-private.pkcs8.age'),pair.priv);};
$('execute').onclick=async()=>{
 if(busy)return;clearOutput();busy=true;fileState='working';const e=++epoch;
 const op=$('operation').value,code=$('code-input').value;
 $('code-input').value='';render();
 const scratch=[];
 try{
   const data=await bytes('document',8*1024*1024+(op==='decrypt'?8192:0));scratch.push(data);
   const name=$('document').files[0].name;
   let result=null,state='success';
   if(op==='sign'||op==='decrypt'){
     const key=await bytes('private-input',16384);scratch.push(key);
     result={data:op==='sign'?await signFile(data,key,code):await decryptFile(data,key,code),name:op==='sign'?name+'.mldsa65.sig':name+'.decrypted'};
   }else if(op==='verify'){
     const pub=txt(await bytes('public-input',4096));
     const sig=await bytes('signature-input',3309);
     state=verifyFile(data,sig,pub)?'valid':'invalid';
   }else if(op==='encrypt'){
     result={data:await encryptFile(data,txt(await bytes('public-input',2048)).trim()),name:name+'.age'};
   }else throw Error('OPERATION');
   if(e!==epoch){result?.data?.fill?.(0);return;}
   output=result;fileState=state;
 }catch{if(e===epoch){clearOutput();fileState='failed';}}
 finally{for(const b of scratch)b.fill(0);$('code-input').value='';busy=false;render();}
};
$('get-output').onclick=()=>{if(output&&!busy)download(output.name,output.data);};
window.addEventListener('pagehide',clearAll);
window.addEventListener('pageshow',event=>{if(event.persisted)clearAll();});
render();
