from playwright.sync_api import sync_playwright
B='http://localhost:8053'
def start():
    p=sync_playwright().start()
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    return p,b
def login(b,user,pw):
    ctx=b.new_context(viewport={'width':1400,'height':1000},accept_downloads=True,locale='de-CH')
    pg=ctx.new_page(); pg.goto(B+'/login/index.php')
    pg.fill('#username',user); pg.fill('#password',pw); pg.click('#loginbtn'); pg.wait_for_load_state()
    return ctx,pg
def opendlg(pg):
    return [(d.get_attribute('id'), d.inner_text()[:600]) for d in pg.query_selector_all('dialog[open]')]
