from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,os,tempfile,re,json
root=Path(__file__).resolve().parent
direct=os.environ.get('QS_DIRECT_FILE')=='1'
if direct:
    url=(root/'dist'/'toolkit.html').as_uri()
else:
    expected_headers=dict(line.split(': ',1) for line in (root/'dist'/'hosting-headers.txt').read_text().splitlines())
    class StagingHandler(SimpleHTTPRequestHandler):
        def end_headers(self):
            for k,v in expected_headers.items():self.send_header(k,v)
            super().end_headers()
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(StagingHandler,directory=str(root/'dist')))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/toolkit.html'
with tempfile.TemporaryDirectory() as d,sync_playwright() as p:
    path=Path(d);document=path/'test.bin';document.write_bytes(bytes(range(256))*257)
    altered=path/'altered.bin';altered.write_bytes(document.read_bytes()+b'x')
    name=os.environ['QS_BROWSER'];browser=getattr(p,name).launch()
    ctx=browser.new_context(accept_downloads=True);page=ctx.new_page()
    requests=[];errors=[]
    page.on('request',lambda r:requests.append(r.url));page.on('pageerror',lambda e:errors.append(str(e)))
    if direct:ctx.set_offline(True)
    response=page.goto(url)
    if not direct:
        assert response is not None and response.status==200
        actual=response.all_headers()
        for k,v in expected_headers.items():assert actual.get(k.lower())==v,k
        print('Staging HTTP security header profile received intact: PASS')
    ctx.set_offline(True)
    page.locator('#language').select_option('en')
    page.locator('#input').fill((root.parent/'examples/rsa-public.pem').read_text())
    page.locator('#analyze').click();expect(page.locator('#out')).to_contain_text('RSA')
    page.locator('#plan').click();expect(page.locator('#planout')).to_contain_text('ML-KEM')
    def download(button,file):
        with page.expect_download() as dl:page.locator('#'+button).click()
        dl.value.save_as(path/file)
    download('save','report.json')
    report=json.loads((path/'report.json').read_text())
    assert report['version']=='0.2.0-private-alpha' and report['assessment']=='structural-only'
    def pair(profile,prefix):
        page.locator('#keytype').select_option(profile);page.locator('#generate').click()
        expect(page.locator('#key-status')).to_have_text(re.compile(r'^Keys generated'),timeout=180000)
        code=page.locator('#recovery').input_value();assert re.fullmatch('[a-f0-9]{64}',code)
        download('get-public',prefix+'.pub');download('get-private',prefix+'.age')
        return code
    def operation(op,doc,pub=None,priv=None,code=None,sig=None,expected='Operation successful.'):
        page.locator('#operation').select_option(op)
        page.locator('#document').set_input_files(doc)
        if pub:page.locator('#public-input').set_input_files(pub)
        if priv:page.locator('#private-input').set_input_files(priv)
        if code:page.locator('#code-input').fill(code)
        # Execute directly after editing the code; the blur/click race must not lose the action.
        if sig:page.locator('#signature-input').set_input_files(sig)
        page.locator('#execute').click()
        expect(page.locator('#file-status')).to_have_text(expected,timeout=180000)
        assert page.locator('#code-input').input_value()==''
    signcode=pair('ML-DSA-65','sign')
    operation('sign',document,priv=path/'sign.age',code=signcode)
    download('get-output','test.sig');assert (path/'test.sig').stat().st_size==3309
    operation('verify',document,pub=path/'sign.pub',sig=path/'test.sig',expected='Signature valid.')
    operation('verify',altered,pub=path/'sign.pub',sig=path/'test.sig',expected='Signature invalid.')
    hybridcode=pair('hybrid','hybrid');assert hybridcode!=signcode
    operation('encrypt',document,pub=path/'hybrid.pub')
    download('get-output','cipher.age')
    operation('decrypt',path/'cipher.age',priv=path/'hybrid.age',code=hybridcode)
    download('get-output','recovered.bin');assert (path/'recovered.bin').read_bytes()==document.read_bytes()
    tampered=bytearray((path/'cipher.age').read_bytes());tampered[-1]^=1
    (path/'tampered.age').write_bytes(tampered)
    operation('decrypt',path/'tampered.age',priv=path/'hybrid.age',code=hybridcode,expected='Operation failed. Check input, profile, code and device resources.')
    assert page.locator('#get-output').is_disabled()
    operation('decrypt',path/'cipher.age',priv=path/'hybrid.age',code='0'*64,expected='Operation failed. Check input, profile, code and device resources.')
    assert page.locator('#get-output').is_disabled()
    operation('sign',document,priv=path/'sign.age',code=signcode)
    expect(page.locator('#get-output')).to_be_enabled()
    page.locator('#document').set_input_files(altered)
    expect(page.locator('#get-output')).to_be_disabled()
    for lang,label in [('ca','Generació de claus protegides'),('es','Generación de claves protegidas')]:
        page.locator('#language').select_option(lang);expect(page.locator('[data-t="keys"]')).to_have_text(label)
    page.locator('#clear-all').click()
    assert page.locator('#recovery').input_value()=='' and page.locator('#get-public').is_disabled() and page.locator('#get-private').is_disabled()
    assert page.locator('#document').input_value()=='' and page.locator('#private-input').input_value()==''
    assert page.locator('#get-output').is_disabled()
    assert page.locator('#input').input_value()=='' and page.locator('#file').input_value()==''
    for id in ('out','planout','labout'):expect(page.locator('#'+id)).to_be_empty()
    assert page.locator('#save').is_disabled()
    assert not errors,errors
    if direct:assert all(x==url for x in requests),requests
    else:assert all(x in (url,url.rsplit('/',1)[0]+'/favicon.ico') for x in requests),requests
    print(name,browser.version,'direct file' if direct else 'loopback','unified toolkit offline: analyzer, plan, protected generation, sign/verify, encrypt/decrypt, tampering, wrong code, translations and clear PASS')
    browser.close()
