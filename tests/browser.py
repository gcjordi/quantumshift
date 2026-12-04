from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,tempfile,json,threading,os
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
with tempfile.TemporaryDirectory() as d:
 key=Path(d)/'key.pem'
 subprocess.run(['openssl','genpkey','-algorithm','RSA','-pkeyopt','rsa_keygen_bits:2048','-out',str(key)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 pub=subprocess.check_output(['openssl','pkey','-in',str(key),'-pubout'],text=True)
 with sync_playwright() as p:
  engine=os.environ.get('QS_BROWSER','chromium'); assert engine in ('chromium','firefox','webkit'); b=getattr(p,engine).launch();ctx=b.new_context(accept_downloads=True);page=ctx.new_page();errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));page.goto(url);ctx.set_offline(True);page.locator('#analyze').wait_for();page.locator('#input').fill(pub);page.locator('#analyze').click();assert 'RSA' in page.locator('#out').inner_text();assert '2048 bits' in page.locator('#out').inner_text();
  with page.expect_download() as dl:page.locator('#save').click()
  report=json.loads(Path(dl.value.path()).read_text());assert report['algorithm']=='RSA';assert 'BEGIN' not in json.dumps(report)
  page.locator('#language').select_option('en');assert 'Structural identification' in page.locator('#out').inner_text();page.locator('#language').select_option('es');assert 'Identificación estructural' in page.locator('#out').inner_text();page.locator('#input').fill(key.read_text());page.locator('#analyze').click();assert 'privada rechazada' in page.locator('#out').inner_text();assert page.locator('#input').input_value()=='';assert page.locator('#save').is_disabled();page.locator('#purpose').select_option('signature');page.locator('#plan').click();assert 'ML-DSA-65' in page.locator('#planout').inner_text();page.locator('#language').select_option('en');
  for alg in ['ML-KEM-768','ML-DSA-65']:
   page.locator('#algorithm').select_option(alg);page.locator('#run').click();page.wait_for_function("document.getElementById('labout').textContent.length > 0");out=page.locator('#labout').inner_text();assert 'Self-test passed' in out or 'No classical fallback' in out;print(alg+': '+('PASS (native)' if 'Self-test passed' in out else 'UNAVAILABLE OR FAILED (not a crypto pass)'))
  assert not errors,errors;assert all(x==url or x.endswith('/favicon.ico') and x.startswith(url.rsplit('/',1)[0]) for x in requests),requests;print(engine+' '+b.version+': offline UI, analysis, JSON, translations, private key rejection, plan, native lab fail-closed/success, no application HTTP requests after initial load: PASS');b.close()
