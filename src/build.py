import json, sys, html, pathlib
ROOT = pathlib.Path(__file__).parent
TPL = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{title}</title>
<meta name="claude:search" content="{search}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112,800&family=Archivo:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:dark;--bg:{bg};--ink:#f1f2fa;--dim:#a6abc2;--acc:{acc};--accInk:{accInk};--card:{card}}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Archivo,system-ui,sans-serif;overflow:hidden}}
canvas{{display:block}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style>
</head>
<body>
<style>
#ov{{position:fixed;inset:0;overflow:auto;background:{grad},var(--bg);z-index:5;display:flex;justify-content:center}}
#ov .in{{max-width:1000px;width:100%;padding:32px 20px 48px;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:center}}
@media(max-width:760px){{#ov .in{{grid-template-columns:minmax(0,1fr)}}}}
h1{{font:800 clamp(48px,9vw,100px)/0.94 Archivo;font-stretch:112%;margin:0}}
h1 span{{color:var(--acc)}}
.lead{{font-size:19px;margin:14px 0 22px;max-width:36ch}}
.btns{{display:flex;flex-wrap:wrap;gap:12px}}
button{{font:700 17px Archivo;border:0;border-radius:10px;padding:14px 22px;min-height:48px;cursor:pointer;background:var(--acc);color:var(--accInk)}}
button.alt{{background:rgba(255,255,255,.1);color:var(--ink)}}
button:disabled{{opacity:.45;cursor:not-allowed}}
button:focus-visible{{outline:3px solid #fff;outline-offset:2px}}
#note{{color:var(--dim);font-size:14px;margin-top:12px}}
.art{{aspect-ratio:1;border-radius:18px;overflow:hidden}}
.art svg{{width:100%;height:100%}}
.ctl{{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}}
.ctl div{{background:var(--card);border-radius:12px;padding:16px 18px}}
.ctl h2{{font:800 18px Archivo;margin:0 0 8px;color:var(--acc)}}
.ctl ul{{margin:0;padding-left:18px;color:var(--dim);font-size:15px}}
.ctl b{{color:var(--ink);font-weight:600}}
#cross{{position:fixed;left:50%;top:50%;width:8px;height:8px;margin:-4px;background:#fff;border-radius:50%;z-index:4;display:none;box-shadow:0 0 0 2px rgba(0,0,0,.5)}}
#hint{{position:fixed;left:12px;bottom:10px;color:var(--ink);font-size:13px;z-index:4;display:none;background:rgba(0,0,0,.5);padding:6px 10px;border-radius:8px}}
</style>
<div id="ov"><div class="in">
  <div>
    <h1>{h1}</h1>
    <p class="lead">{lead}</p>
    <div class="btns">
      <button id="bvr" disabled>Entrer en VR</button>
      {arbtn}
      <button id="bpc" class="alt">Jouer sur ordinateur</button>
    </div>
    <p id="note">Recherche d'un casque VR…</p>
  </div>
  <div class="art" aria-hidden="true">{svg}</div>
  <div class="ctl">{cards}</div>
</div></div>
<div id="cross"></div>
<div id="hint">{hint}</div>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}}}</script>
<script type="module">
import * as THREE from 'three';
{{
{kit}
{game}
}}
</script>
</body>
</html>
"""
def build(gid):
    cfg = json.loads((ROOT/'games'/f'{gid}.json').read_text(encoding='utf-8'))
    cards = ''.join(f'<div><h2>{c[0]}</h2><ul>' + ''.join(f'<li>{li}</li>' for li in c[1]) + '</ul></div>' for c in cfg['cards'])
    out = TPL.format(title=cfg['title'], search=html.escape(cfg['search']), bg=cfg['bg'], acc=cfg['acc'], accInk=cfg.get('accInk','#08101a'),
        card=cfg['card'], grad=cfg['grad'], h1=cfg['h1'], lead=cfg['lead'],
        arbtn='<button id="bar" disabled>Mode salon</button>' if cfg.get('ar') else '',
        svg=cfg['svg'], cards=cards, hint=cfg['hint'],
        kit=(ROOT/'kit.js').read_text(encoding='utf-8'), game=(ROOT/'games'/f'{gid}.js').read_text(encoding='utf-8'))
    dest = ROOT.parent/f'{gid}.html'
    dest.write_text(out, encoding='utf-8')
    print('built', gid, len(out))
ALL = ['echo','rembobine','parade','chute','ricochet','ballet','runes']
for g in (sys.argv[1:] or ALL): build(g)
