"""Structural checks for index.html and every page dumped by render.test.mjs."""
import glob, re, sys
from html.parser import HTMLParser
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','use','path','circle','rect','stop'}
SVG_LEAF = {'use','path','circle','rect','stop'}
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.stack=[]; s.errs=[]; s.ids={}; s.a_depth=0; s.btn=None; s.btn_text=''; s.a=None; s.a_text=''
    def handle_starttag(s, tag, attrs):
        a=dict(attrs)
        if 'id' in a:
            s.ids[a['id']]=s.ids.get(a['id'],0)+1
        if tag=='a':
            if s.a_depth: s.errs.append(f'nested <a> {a.get("href")}')
            s.a_depth+=1; s.a=a; s.a_text=''
            if not a.get('href'): s.errs.append(f'<a> without href: {a}')
        if tag=='button': s.btn=a; s.btn_text=''
        if tag not in VOID: s.stack.append(tag)
    def handle_startendtag(s, tag, attrs): s.handle_starttag(tag, attrs);
    def handle_endtag(s, tag):
        if tag in VOID: return
        if tag=='a':
            s.a_depth-=1
            if not s.a_text.strip() and not s.a.get('aria-label'): s.errs.append(f'link without accessible name: {s.a.get("href")}')
        if tag=='button':
            if not s.btn_text.strip() and not s.btn.get('aria-label'): s.errs.append(f'button without accessible name: {s.btn}')
            s.btn=None
        if not s.stack: s.errs.append(f'stray </{tag}>'); return
        if s.stack[-1]!=tag:
            s.errs.append(f'mismatch: expected </{s.stack[-1]}> got </{tag}> (stack tail {s.stack[-4:]})')
            if tag in s.stack:
                while s.stack and s.stack.pop()!=tag: pass
        else: s.stack.pop()
    def handle_data(s, d):
        if s.a_depth: s.a_text+=d
        if s.btn is not None: s.btn_text+=d
files=['index.html']+sorted(glob.glob('tests/out/*/*.html'))
bad=0
for f in files:
    src=open(f).read()
    p=P(); p.feed(src); p.close()
    errs=list(p.errs)
    if p.stack and f!='index.html': errs.append(f'unclosed: {p.stack}')
    dup=[k for k,v in p.ids.items() if v>1]
    if dup: errs.append(f'duplicate ids: {dup}')
    if errs:
        bad+=1; print('✖',f); [print('   ',e) for e in errs[:8]]
# CSP hash of the inline theme script must match the meta tag
import hashlib, base64
idx=open('index.html').read()
m=re.search(r'<script>(.*?)</script>', idx, re.S)
h='sha256-'+base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode()
if f"'{h}'" not in idx:
    bad+=1; print('✖ CSP hash does not match the inline theme script — expected', h)
else:
    print('✔ CSP hash matches inline theme script')
# every id referenced by app.js via $('#id') must exist in index.html (or be created at runtime)
app=open('assets/js/app.js').read()
ids=set(re.findall(r'\$\(\'#([\w-]+)', app))|set(re.findall(r'getElementById\(\'([\w-]+)', app))
runtime={'rom-title','filter-summary'}
missing=[i for i in sorted(ids) if f'id="{i}"' not in idx and i not in runtime]
if missing: bad+=1; print('✖ ids used in app.js but missing in index.html:', missing)
else: print(f'✔ all {len(ids)} element ids referenced by app.js exist')
print(f'{len(files)} files checked, {bad} with problems')
sys.exit(1 if bad else 0)
