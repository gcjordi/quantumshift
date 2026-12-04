import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('Hosting headers bind exact standalone script and stylesheet',()=>{
 const html=readFileSync('dist/toolkit.html','utf8');
 const lines=readFileSync('dist/hosting-headers.txt','utf8').trim().split('\n');
 const config=readFileSync('dist/ionos.htaccess','utf8');
 const headers=Object.fromEntries(lines.map(l=>{const i=l.indexOf(': ');return [l.slice(0,i),l.slice(i+2)];}));
 const policy=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)[1];
 assert.equal(headers['Content-Security-Policy'],policy+"; frame-ancestors 'none'");
 for(const [tag,directive] of [['script','script-src'],['style','style-src']]){
   const matches=[...html.matchAll(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>','g'))];
   assert.equal(matches.length,1);
   const hash=createHash('sha256').update(matches[0][1]).digest('base64');
   assert.ok(policy.includes(directive+" 'sha256-"+hash+"'"));
 }
 assert.ok(policy.includes("connect-src 'none'"));
 assert.ok(!policy.includes('unsafe-'));
 assert.equal(headers['Cache-Control'],'no-store');
 assert.equal(headers['X-Frame-Options'],'DENY');
 assert.equal(headers['X-Content-Type-Options'],'nosniff');
 assert.equal(headers['Referrer-Policy'],'no-referrer');
 for(const [k,v] of Object.entries(headers))assert.ok(config.includes('Header always set '+k+' "'+v+'"'));
});
