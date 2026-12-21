import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.makedirs('shots', exist_ok=True); os.makedirs('out', exist_ok=True)
from pw import *
S='shots/'
p,b=start(); ctx,pg=login(b,'lp','Sim-Lehrperson-1!')
print('NACH ANMELDUNG:', pg.url, '| angemeldet' if pg.query_selector('#user-menu-toggle, .usermenu .userbutton') else '| NICHT angemeldet: ' + pg.inner_text('body')[:300].replace('\n', ' '))
msgs=[]; pg.on('pageerror',lambda e: msgs.append('PAGEERROR '+str(e)))
pg.on('dialog', lambda d: (msgs.append('JSDIALOG '+d.message[:200]), d.accept()))
# Aufzeichnung aller Abrufe des Tools (für die Fehlersuche bei einem Abbruch)
netz=[]; pg.on('response', lambda r: netz.append(f"{r.status} {r.request.method} {r.url}" + (f" <- {r.request.redirected_from.url}" if r.request.redirected_from else "")))
for u in ['/course/view.php?id=2','/grade/report/grader/index.php?id=2','/grade/export/txt/index.php?id=2','/group/overview.php?id=2','/mod/quiz/index.php?id=2']:
    pg.goto(B+u, timeout=180000)
# Das Test-Moodle verliert nach dem Aufwärmen manchmal die Anmeldung (nur in der Testumgebung beobachtet).
# Dann einmal neu anmelden und es sichtbar im Protokoll vermerken.
pg.goto(B+'/my/')
if '/login/' in pg.url:
    print('HINWEIS: Anmeldung nach dem Aufwärmen verloren, neu angemeldet')
    ctx.close(); ctx,pg=login(b,'lp','Sim-Lehrperson-1!')
    pg.on('pageerror',lambda e: msgs.append('PAGEERROR '+str(e)))
    pg.on('dialog', lambda d: (msgs.append('JSDIALOG '+d.message[:200]), d.accept()))
    pg.on('response', lambda r: netz.append(f"{r.status} {r.request.method} {r.url}" + (f" <- {r.request.redirected_from.url}" if r.request.redirected_from else "")))
pg.goto(B+'/kn/KN-Notenuebersicht.html'); pg.wait_for_timeout(1500)
pg.fill('#inKz','GRIA'); pg.click('#bKzOk'); pg.wait_for_timeout(500)
pg.click('#bDdOhne'); pg.wait_for_timeout(500)
pg.click('#bMoodle'); pg.fill('#mKurs','2'); pg.click('#mLaden')
try:
    pg.wait_for_function("document.querySelector('#mOk') && !document.querySelector('#mOk').disabled",timeout=180000)
except Exception:
    print('STATUS beim Abbruch:', pg.inner_text('#mStatus')); pg.screenshot(path=S+'00_fehler_aus_moodle_lesen.png',full_page=True)
    print('ABRUFE mit Anmeldung oder Umleitung:', *[x for x in netz if 'login' in x or x.startswith(('30', '4', '5'))], sep='\n  ')
    print('\n'.join(msgs)); raise
pg.fill('#mKlasse','SIM_HS26'); pg.click('#mOk'); pg.wait_for_timeout(1500)
rows=[r.strip() for r in pg.eval_on_selector_all('#tabwrap tbody tr td:nth-child(3)','e=>e.map(x=>x.textContent)')]
rolle={'Lea':'L1','Tim':'L2','Mia':'L3','Jan':'L4','Noah':'L5'}
order=[rolle.get(v) for v in rows if v in rolle]; print('Reihenfolge', order)
def neuer_kn(name,mx):
    pg.click('#bKN'); pg.wait_for_timeout(300); pg.fill('#nkName',name); pg.check('#nkPkt'); pg.fill('#nkMax',str(mx)); pg.click('#nkOk'); pg.wait_for_timeout(600)
def punkte(j,werte):
    for i,r in enumerate(order):
        el=pg.query_selector(f'input.pt[data-i="{i}"][data-j="{j}"]'); el.fill(str(werte[r])); el.press('Tab'); pg.wait_for_timeout(150)
neuer_kn('KN 3: Papierprüfung Ventile',24)
pg.click('input[data-bw="2"]'); pg.wait_for_timeout(500)
pg.fill('#bwP6','20'); pg.check('#bwKnick'); pg.fill('#bwP4','12'); pg.screenshot(path=S+'03_knick_kn3.png'); pg.click('#bwOk'); pg.wait_for_timeout(600)
print('nach bw', opendlg(pg))
g=pg.query_selector('input.gwi[data-gw="2"]'); g.fill('2'); g.press('Tab'); pg.wait_for_timeout(400)
punkte(2,{'L1':22,'L2':16,'L3':9,'L4':13,'L5':17})
i5=order.index('L5'); pg.click(f'button[data-bo="{i5}"][data-boj="2"]'); pg.wait_for_timeout(400)
pg.fill('#boP','2'); pg.fill('#boG','Zusatzauftrag Ventilinsel'); pg.click('#boOk'); pg.wait_for_timeout(500)
neuer_kn('KN 4: Vortrag Druckluftaufbereitung',12)
punkte(3,{'L1':11,'L2':9,'L3':6,'L4':10,'L5':8})
pg.wait_for_timeout(800)
print('DIALOGE', opendlg(pg))
pg.screenshot(path=S+'04_tabelle_vier_kn.png',full_page=True)
res={}
for i,r in enumerate(order):
    res[r]=[pg.inner_text(f'#nt{i}_{j}') for j in range(4)]
tn=pg.eval_on_selector_all('#tabwrap tbody tr td.sum','e=>e.map(x=>x.textContent.trim())')
SOLL={'L1':(['6.0','6.0','6.0','5.6'],'5.92'),'L2':(['4.8','4.8','5.0','4.8'],'4.88'),'L3':(['2.3','2.3','3.3','3.5'],'2.94'),'L4':(['6.0','–','4.3','5.2'],'4.95'),'L5':(['3.5','6.0','5.8','4.3'],'5.08')}
FEHLER=[]
for i,r in enumerate(order):
    t=tn[i] if i<len(tn) else '?'
    print(r, res[r], 'Teilnote', t)
    if (res[r],t)!=SOLL[r]: FEHLER.append(f'{r}: ist {res[r]} {t}, soll {SOLL[r]}')
pg.click('#bZB'); pg.wait_for_timeout(600)
pg.fill('#zbZiel','HKB_A_AUT'); pg.fill('#zbKurs','3'); pg.wait_for_timeout(400)
print('ZBVOR', pg.inner_text('#zbVor')[:800])
# Reserve: CSV herunterladen (Dialog bleibt danach zu)
with pg.expect_download() as d: pg.click('#zbOk')
fn=d.value.suggested_filename; d.value.save_as('out/'+fn); print('DATEI',fn); print(open('out/'+fn,encoding='utf-8-sig').read())
pg.wait_for_timeout(600)
# Ins Zeugnisbuch: 1. Vergleichen, 2. Klassennamen eintippen und schreiben, 3. nochmals vergleichen
def warte_text(sel, nicht):
    pg.wait_for_function(f"(()=>{{const t=document.querySelector('{sel}').textContent;return t && !/{nicht}/.test(t)}})()",timeout=120000)
pg.click('#bZB'); pg.wait_for_timeout(500); pg.fill('#zbZiel','HKB_A_AUT'); pg.fill('#zbKurs','3')
pg.click('#zbTr'); warte_text('#zbTrOut','Lese')
vergleich=pg.inner_text('#zbTrOut'); print('VERGLEICH', vergleich)
pg.screenshot(path=S+'05_vergleich.png',full_page=True)
if '5 neu' not in vergleich: FEHLER.append('Vergleich zeigt nicht «5 neu»')
if pg.is_hidden('#zbSchrTeil'): FEHLER.append('Schreibteil nicht frei')
pg.fill('#zbBest','SIM_HS2'); pg.wait_for_timeout(200)
if not pg.is_disabled('#zbSchreib'): FEHLER.append('Schreiben frei ohne richtigen Klassennamen')
pg.fill('#zbBest','SIM_HS26'); pg.wait_for_timeout(200)
pg.click('#zbSchreib'); warte_text('#zbSchrOut','…')
schreiben=pg.inner_text('#zbSchrOut'); print('SCHREIBEN', schreiben)
pg.screenshot(path=S+'06_geschrieben.png',full_page=True)
if '5 Teilnoten geschrieben und kontrolliert' not in schreiben: FEHLER.append('Schreiben nicht erfolgreich: '+schreiben)
pg.click('#zbTr'); warte_text('#zbTrOut','Lese')
nochmals=pg.inner_text('#zbTrOut'); print('NOCHMALS', nochmals[:300])
if 'Nichts zu schreiben' not in nochmals: FEHLER.append('Nach dem Schreiben gibt es noch etwas zu schreiben')
pg.click('#zbAbbr'); pg.wait_for_timeout(300)
print('DIALOGE', opendlg(pg))
pg.click('#bCheck'); pg.wait_for_timeout(400); pg.fill('#ckKurs','2'); pg.click('#ckStart')
pg.wait_for_function("document.querySelector('#ckFazit').textContent && !/Prüfe/.test(document.querySelector('#ckFazit').textContent)",timeout=60000)
print('PRUEFEN'); print(pg.inner_text('#dlgCheck')); pg.screenshot(path=S+'11_pruefen.png',full_page=True)
print('MIGRATION', pg.evaluate("()=>{const k={'TA26e \u00b7 HS26':{kn:[],lernende:[],log:[]}};const a=window.__kn.alteNamenUmbenennen(k,'TA26e \u00b7 HS26');return a+' | '+Object.keys(k).join(',')+' | '+k['TA26e_HS26'].log[0].art}"))
print('VERSION', pg.inner_text('#ver'), '| Mittelpunkte auf der Seite:', pg.evaluate("()=>document.body.innerText.split('\u00b7').length-1"))
print('\n'.join(msgs))
b.close(); p.stop()
csv=open('out/'+fn,encoding='utf-8-sig').read()
if 'KN2 fehlt' not in csv or 'Zusatzauftrag Ventilinsel' not in csv: FEHLER.append('Feedback unvollständig')
if '\u00b7' in csv: FEHLER.append('Mittelpunkt in der CSV')
if FEHLER: print('FEHLER:', *FEHLER, sep='\n'); sys.exit(1)
print('OK: alle Noten und Teilnoten = Sollwerte')
