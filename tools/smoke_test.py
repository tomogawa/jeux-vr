"""Test rapide sur ordinateur : ouvre chaque jeu, lance le mode ordinateur et signale les erreurs JavaScript.

Usage :
    pip install playwright && python3 -m playwright install chromium
    python3 tools/smoke_test.py              # tous les jeux
    python3 tools/smoke_test.py stase.html   # un seul
"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAMES = sys.argv[1:] or sorted(p.name for p in ROOT.glob('*.html') if p.name != 'index.html')

async def test(browser, name):
    page = await browser.new_page(viewport={'width': 1100, 'height': 650})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    await page.goto((ROOT / name).as_uri())
    await page.wait_for_timeout(1500)
    if await page.locator('#bpc').count():
        await page.click('#bpc')
        await page.wait_for_timeout(3000)
    shot = ROOT / 'tools' / f'capture_{name.replace(".html", "")}.png'
    await page.screenshot(path=str(shot))
    await page.close()
    return errors

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        bad = 0
        for name in GAMES:
            errs = await test(browser, name)
            print(('OK    ' if not errs else 'ERREUR') + f'  {name}' + (f'  -> {errs[:3]}' if errs else ''))
            bad += bool(errs)
        await browser.close()
    sys.exit(1 if bad else 0)

asyncio.run(main())
