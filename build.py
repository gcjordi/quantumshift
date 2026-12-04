from pathlib import Path
import hashlib,base64
p=Path(__file__).parent
core=(p/'src/core.mjs').read_text().replace('export function ','function ').replace('export async function ','async function ')
ui=(p/'src/ui.mjs').read_text().split('\n',1)[1]
script=core+'\n'+ui
style=(p/'src/style.css').read_text()
def h(x):return base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()
csp=f"default-src 'none'; script-src 'sha256-{h(script)}'; style-src 'sha256-{h(style)}'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"
(p/'index.html').write_text((p/'src/template.html').read_text().replace('__CSP__',csp).replace('__SCRIPT__',script).replace('__STYLE__',style))
