from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,os,json
root=Path(__file__).resolve().parent/'dist'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/evaluation.html'
with sync_playwright() as p:
    name=os.environ['QS_BROWSER']
    browser=getattr(p,name).launch()
    ctx=browser.new_context()
    page=ctx.new_page()
    errors=[]; requests=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: requests.append(r.url))
    page.goto(url)
    ctx.set_offline(True)
    page.locator('#run').click()
    result=json.loads(page.locator('#out').inner_text())
    assert result==[{'name':a,'engine':'noble-post-quantum@0.7.1','passed':True} for a in ('ML-KEM-768','ML-DSA-65')]
    assert page.locator('#out').get_attribute('data-status')=='passed'
    assert not errors,errors
    assert all(x in (url,url.rsplit('/',1)[0]+'/favicon.ico') for x in requests),requests
    print(name,browser.version,'portable ML-KEM-768 and ML-DSA-65 actual operations offline: PASS')
    browser.close()
