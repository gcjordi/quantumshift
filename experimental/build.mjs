import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
const x=await build({entryPoints:['entry.mjs'],bundle:true,platform:'browser',format:'iife',target:'es2022',write:false,legalComments:'inline'});
const code=x.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const hash=createHash('sha256').update(code).digest('base64');
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-'+hash+'\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><title>QuantumShift private portable evaluation</title><h1>Experimental portable PQC evaluation</h1><p>Temporary synthetic keys only. Not a production tool. No export or storage.</p><button id="run">Run portable tests</button><pre id="out"></pre><script>'+code+'</script></html>';
await mkdir('dist',{recursive:true});await writeFile('dist/evaluation.html',html);
