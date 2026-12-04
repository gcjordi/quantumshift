import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const bundle=await build({entryPoints:['toolkit-entry.mjs'],bundle:true,platform:'browser',format:'iife',target:'es2022',write:false,legalComments:'inline'});
const code=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const hash=x=>createHash('sha256').update(x).digest('base64');
const style=await readFile('../src/style.css','utf8')+'\n[hidden]{display:none!important}input[type=password],input[readonly]{width:100%;padding:10px;background:#0b1424;color:inherit;border:1px solid #526982;border-radius:7px}';
const extra=await readFile('toolkit-template.html','utf8');
const csp="default-src 'none'; script-src 'sha256-"+hash(code)+"'; style-src 'sha256-"+hash(style)+"'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'";
let html=await readFile('../src/template.html','utf8');
html=html.replace('<footer>',extra+'<footer>').replace('QuantumShift 0.1.0-alpha','QuantumShift 0.2.0-private-alpha').replace('<script type="module">','<script>').replace('__CSP__',()=>csp).replace('__STYLE__',()=>style).replace('__SCRIPT__',()=>code);
await mkdir('dist',{recursive:true});await writeFile('dist/toolkit.html',html);

// Hosting example only; do not deploy to an origin until HTTPS, access control and headers are verified.
const headers=[
 ['Content-Security-Policy',csp+"; frame-ancestors 'none'"],
 ['Referrer-Policy','no-referrer'],
 ['X-Content-Type-Options','nosniff'],
 ['X-Frame-Options','DENY'],
 ['Cache-Control','no-store'],
 ['Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=()']
];
await writeFile('dist/hosting-headers.txt',headers.map(([k,v])=>k+': '+v).join('\n')+'\n');
await writeFile('dist/ionos.htaccess','# Example for dedicated HTTPS Apache document root; verify server support.\n'+headers.map(([k,v])=>'Header always set '+k+' "'+v+'"').join('\n')+'\nOptions -Indexes\n');
