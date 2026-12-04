from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,os,tempfile,subprocess,re
root=Path(__file__).resolve().parent
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/generator.html'
with sync_playwright() as p:
    name=os.environ['QS_BROWSER']
    browser=getattr(p,name).launch()
    ctx=browser.new_context(accept_downloads=True)
    page=ctx.new_page()
    errors=[];requests=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: requests.append(r.url))
    page.goto(url);ctx.set_offline(True)
    previous=None
    for alg in ('ML-KEM-768','ML-DSA-65'):
        page.locator('#algorithm').select_option(alg)
        page.locator('#generate').click()
        page.wait_for_function("document.getElementById('status').textContent.startsWith('PASS') || document.getElementById('status').textContent.startsWith('FAILED')",timeout=180000)
        assert page.locator('#status').inner_text().startswith('PASS')
        recovery=page.locator('#recovery').input_value()
        assert re.fullmatch('[a-f0-9]{64}',recovery) and recovery!=previous
        previous=recovery
        with tempfile.TemporaryDirectory() as d:
            target=Path(d)
            fd=os.open(target/'recovery',os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
            with os.fdopen(fd,'w') as f:f.write(recovery)
            for button,file in (('pub','public.pem'),('priv','private.age')):
                with page.expect_download() as dl:page.locator('#'+button).click()
                dl.value.save_as(target/file)
            assert (target/'private.age').read_bytes().startswith(b'age-encryption.org/v1')
            subprocess.run(['node',str(root/'age-protection/check-browser-output.mjs'),d,alg],check=True)
        page.locator('#clear').click()
        assert page.locator('#recovery').input_value()=='' and page.locator('#priv').is_disabled() and page.locator('#pub').is_disabled()
    assert not errors,errors
    assert all(x in (url,url.rsplit('/',1)[0]+'/favicon.ico') for x in requests),requests
    print(name,browser.version,'protected generation offline and clear: PASS')
    browser.close()
