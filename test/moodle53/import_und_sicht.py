import sys, glob, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.makedirs('shots', exist_ok=True)
TEXT={}
from pw import *
S='shots/'
f=sorted(glob.glob('out/SIM_HS26_AUT_*.csv'))[-1]
p,b=start(); ctx,pg=login(b,'lp','Sim-Lehrperson-1!')
pg.goto(B+'/grade/import/csv/index.php?id=3'); pg.wait_for_load_state()
pg.click('.fp-btn-choose'); pg.wait_for_timeout(1500)
pg.click('text=Upload a file'); pg.wait_for_timeout(1000)
pg.set_input_files('.fp-upload-form input[type=file]',f)
pg.click('.fp-upload-btn'); pg.wait_for_timeout(2500)
pg.evaluate("document.querySelectorAll('fieldset.collapsible').forEach(f=>f.classList.remove('collapsed'))")
pg.select_option('select[name=encoding]','UTF-8'); pg.check('input[name=separator][value=comma]')
pg.screenshot(path=S+'06_import_upload.png',full_page=True)
pg.click('#id_submitbutton'); pg.wait_for_load_state()
pg.evaluate("document.querySelectorAll('fieldset.collapsible').forEach(f=>f.classList.remove('collapsed'))")
labels=pg.evaluate("Array.from(document.querySelectorAll('select[name=mapfrom] option')).map(o=>[o.value,o.textContent.trim()])")
pg.select_option('select[name=mapfrom]',[v for v,t in labels if t=='email'][0]); pg.select_option('select[name=mapto]','useremail')
for sel in pg.query_selector_all('select[name^="mapping_"]'):
    sid=sel.get_attribute('id'); lab=pg.evaluate(f"document.querySelector('label[for=\"{sid}\"]').textContent").strip()
    opts=pg.evaluate(f"Array.from(document.getElementById('{sid}').options).map(o=>[o.value,o.textContent.trim()])")
    want={'HKB_A_AUT':'HKB_A_AUT','Feedback':'HKB_A_AUT'}.get(lab)
    if lab=='Feedback': cand=[v for v,t in opts if 'HKB_A_AUT' in t and v.startswith('feedback')]
    elif want: cand=[v for v,t in opts if t==want and not v.startswith('feedback')]
    else: cand=['0']
    print('Zuordnung',lab,'->',cand, [t for v,t in opts if 'HKB' in t])
    sel.select_option(cand[0] if cand else '0')
pg.screenshot(path=S+'07_import_zuordnung.png',full_page=True)
pg.click('#id_submitbutton'); pg.wait_for_load_state()
pg.screenshot(path=S+'08_import_ergebnis.png',full_page=True)
erg=pg.inner_text('#region-main'); print(erg[:600]); TEXT['import']=erg
pg.goto(B+'/grade/report/grader/index.php?id=3'); pg.wait_for_load_state()
pg.screenshot(path=S+'09_bewerterbericht.png',full_page=True)
print(pg.inner_text('table.gradereport-grader-table')[:900] if pg.query_selector('table.gradereport-grader-table') else pg.inner_text('#region-main')[:900])
ctx.close()
for un in ['l5','l4']:
    ctx,pg=login(b,un,'Sim-Lernende-1!')
    pg.goto(B+'/grade/report/user/index.php?id=3'); pg.wait_for_load_state()
    pg.screenshot(path=S+f'10_sicht_lernende_{un}.png',full_page=True)
    t=pg.inner_text('table.user-grade') if pg.query_selector('table.user-grade') else pg.inner_text('#region-main')[:800]
    print('==',un); print(t); TEXT[un]=t
    ctx.close()
b.close(); p.stop()
F=[]
if not ('success' in TEXT.get('import','').lower() or 'erfolgreich' in TEXT.get('import','').lower()): F.append('Import nicht erfolgreich')
if '5.08' not in TEXT.get('l5',''): F.append('L5 sieht nicht 5.08')
if '4.95' not in TEXT.get('l4','') or 'KN2 fehlt' not in TEXT.get('l4',''): F.append('L4 sieht nicht 4.95 mit «KN2 fehlt»')
if F: print('FEHLER:', *F, sep='\n'); sys.exit(1)
print('OK: Import und Sicht der Lernenden wie erwartet')
