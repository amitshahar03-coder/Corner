import os,re,subprocess,tempfile
ROOT=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(ROOT,'src')
def rd(n): return open(os.path.join(SRC,n),encoding='utf-8').read()
h=rd('base.html')
js=rd('assistant.js')+'\n'+rd('home.js')+'\n'+rd('sport.js')+'\n'+rd('formfix.js')+'\n'+rd('bank.js')+'\n'+rd('cal.js')+'\n'+rd('plan2.js')+'\nrender();\n'
i=h.rindex('</body>'); h=h[:i]+'<script>\n'+js+'</script>\n'+h[i:]
sj=rd('strength.js'); i=h.rindex('</body>'); h=h[:i]+'<script>\n'+sj+'</script>\n'+h[i:]
os.makedirs(os.path.join(ROOT,'dist'),exist_ok=True)
open(os.path.join(ROOT,'dist','index.html'),'w',encoding='utf-8').write(h)
s=re.findall(r'<script>(.*?)</script>',h,re.S)
tmp=tempfile.mkdtemp()
ok=True
for i,code in enumerate(s):
    f=os.path.join(tmp,'s%d.js'%i); open(f,'w',encoding='utf-8').write(code)
    err=subprocess.run(['node','--check',f],capture_output=True,text=True).stderr
    print('script %d:'%i, err[:400] or 'ok'); ok = ok and not err
raise SystemExit(0 if ok else 1)
