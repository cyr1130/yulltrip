# 수정 후 다시 묶기: python3 build.py
import subprocess
subprocess.run(['npx','-y','esbuild','src/app.js','--bundle','--minify','--format=iife','--alias:three=./lib/three.module.js','--outfile=app.js'],check=True)

# 파일 하나로 합친 버전 (폰트·이미지·코드 모두 포함)
import re,base64,mimetypes,os,hashlib
b=lambda p:'data:%s;base64,%s'%('font/woff2' if p.endswith('woff2') else mimetypes.guess_type(p)[0],base64.b64encode(open(p,'rb').read()).decode())
css=re.sub(r'url\((assets/[^)]+)\)',lambda m:'url(%s)'%b(m[1]),open('style.css').read())
h=open('index.html').read()
# 영상을 바꿔도 브라우저에 남은 예전 파일과 섞이지 않게, 내용이 바뀌면 주소의 v값도 바뀜
h=re.sub(r'"(assets/(?:hero|end|icons|coins|coin\d)\.(?:mp4|webp))(?:\?v=\w*)?"',lambda m:'"%s?v=%s"'%(m[1],hashlib.md5(open(m[1],'rb').read()).hexdigest()[:8]),h)
# 가이드 PDF: assets/guide.pdf가 있으면 '가이드 다운받기' 버튼에 연결
G='assets/guide.pdf' if os.path.exists('assets/guide.pdf') else ''
h=re.sub(r'data-guide="[^"]*"','data-guide="%s"'%G,h);open('index.html','w').write(h)
if G:h=h.replace('data-guide="%s"'%G,'data-guide="%s"'%b(G))
h=h.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
h=re.sub(r'<link rel="preload"[^>]*>\n','',h)
h=re.sub(r'(src|poster)="(assets/[^"?]+)(?:\?[^"]*)?"',lambda m:'%s="%s"'%(m[1],b(m[2])),h)
h=h.replace('<script src="app.js"></script>','<script>'+open('app.js').read().replace('</script','<\\/script')+'</script>')
open('체험단_신청페이지.html','w').write(h)
