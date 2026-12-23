"""Oyunu gerçek tarayıcıda baştan sona oynar, iki sonu da görür. Kullanım: python scripts/smoke.py [ekran_goruntusu_klasoru]"""
import sys, threading, functools, http.server
from playwright.sync_api import sync_playwright
out = sys.argv[1] if len(sys.argv) > 1 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='dist'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    for ending, size in (('Açık denize, Diplilere', (390, 780)), ('Vapurun yoluna', (1280, 720))):
        pg = b.new_page(viewport={'width': size[0], 'height': size[1]}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/fonts.g*/**', lambda r: r.abort())
        shot = lambda n: out and pg.screenshot(path=f'{out}/{size[0]}-{n}.png')
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); shot('0-title')
        pg.click('#start'); pg.evaluate('sonVapur.manual()')
        sid = lambda: pg.evaluate('sonVapur.STEPS[sonVapur.G.step].id'); tick = lambda s: pg.evaluate(f'sonVapur.tick({s})')
        def go(x, y): pg.evaluate(f'Object.assign(sonVapur.G,{{x:{x},y:{y}}})'); tick(.1)
        def chat():
            while pg.evaluate("sonVapur.G.mode") == 'talk': pg.click('#opts button')
        def do(x, y): go(x, y); pg.click('#act'); shot(sid() + '-talk'); chat()
        P = pg.evaluate('sonVapur.POS')
        at = lambda k: do(P[k][0], P[k][1] + 24)
        tick(1); shot('1-start'); at('rifat'); at('nermin')
        for x, y in ((760, 1130), (1180, 1130), (1330, 700)): go(x, y)
        chat(); assert sid() == 'lamps', sid()
        do(900, 925); do(455, 925); assert sid() == 'dusk1', sid()
        at('nermin'); assert sid() == 'night1'
        go(900, 930); tick(12); shot('2-night'); 
        # Lamba altında hareketsiz durmak: ilk gece sonucu bilgi olarak yazılır
        tick(34); print('gece 1, yalnız lamba altında:', sid(), 'can', pg.evaluate('sonVapur.G.hp'))
        if sid() == 'night1': pg.evaluate('sonVapur.G.hp=3;sonVapur.G.clock=99'); 
        if pg.is_visible('#again'): pg.click('#again'); pg.evaluate('sonVapur.G.clock=99')
        tick(.1); assert sid() == 'salih', sid()
        at('salih')
        for s in pg.evaluate('sonVapur.SHARDS'): do(s['x'], s['y'] + 5)
        assert sid() == 'radio', sid()
        go(P['radio'][0], P['radio'][1]); pg.click('#act'); pg.fill('#dial', '19.4'); shot('3-radio'); pg.click('#listen'); chat()
        at('nermin'); assert sid() == 'night2'
        go(700, 1100); pg.evaluate('sonVapur.G.hp=99'); tick(20); pg.evaluate('sonVapur.raise(true)'); tick(.5); shot('4-night2'); pg.evaluate('sonVapur.raise(false);sonVapur.G.clock=99'); tick(.1)
        at('rifat'); at('tower'); assert sid() == 'night3'
        pg.evaluate('sonVapur.G.hp=1'); go(1000, 1000); tick(60); assert pg.is_visible('#again'), 'ölüm ekranı gelmedi'; pg.click('#again')
        pg.evaluate('sonVapur.G.hp=99'); tick(15); shot('5-tower'); tick(26); chat(); shot('6-choice')
        pg.click(f'#opts button:has-text("{ending}")'); tick(3); shot('7-ending'); tick(4); shot('8-end')
        assert pg.is_visible('#end') and not errs, errs
        print('tamam:', ending, pg.inner_text('#endTitle')); pg.close()
    b.close()
