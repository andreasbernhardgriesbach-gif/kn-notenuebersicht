# Prüft nach dem Schreiben durch das Tool den Bewerterbericht im Zeugnisbuch und die Sicht der Lernenden L4 und L5.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.makedirs('shots', exist_ok=True)
TEXT={}
from pw import *
S='shots/'
p,b=start(); ctx,pg=login(b,'lp','Sim-Lehrperson-1!')
pg.goto(B+'/grade/report/grader/index.php?id=3'); pg.wait_for_load_state()
pg.screenshot(path=S+'07_bewerterbericht.png',full_page=True)
print(pg.inner_text('table.gradereport-grader-table')[:900] if pg.query_selector('table.gradereport-grader-table') else pg.inner_text('#region-main')[:900])
ctx.close()
for un in ['l5','l4']:
    ctx,pg=login(b,un,'Sim-Lernende-1!')
    pg.goto(B+'/grade/report/user/index.php?id=3'); pg.wait_for_load_state()
    pg.screenshot(path=S+f'08_sicht_lernende_{un}.png',full_page=True)
    t=pg.inner_text('table.user-grade') if pg.query_selector('table.user-grade') else pg.inner_text('#region-main')[:800]
    print('==',un); print(t); TEXT[un]=t
    ctx.close()
b.close(); p.stop()
F=[]
if '5.08' not in TEXT.get('l5',''): F.append('L5 sieht nicht 5.08')
if '4.95' not in TEXT.get('l4','') or 'KN2 fehlt' not in TEXT.get('l4',''): F.append('L4 sieht nicht 4.95 mit «KN2 fehlt»')
if F: print('FEHLER:', *F, sep='\n'); sys.exit(1)
print('OK: Zeugnisbuch und Sicht der Lernenden wie erwartet')
