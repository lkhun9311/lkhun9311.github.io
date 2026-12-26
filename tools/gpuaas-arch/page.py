import sys
body = open(sys.argv[2]).read()
steps = sys.argv[3:] 
html = f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="http://127.0.0.1:26475/assets/styles.css"></head><body><div class="container reading"><main><article class="article-body"><figure class="diagram fig-play fp-trail">{body}<div class="fp-bar"><button type="button" class="fp-toggle" hidden data-pause="Pause" data-play="Play" aria-pressed="true">Pause</button><button type="button" class="fp-reset" hidden>Restart</button></div><ol class="fp-steps">{''.join('<li><span>step</span></li>' for _ in steps)}</ol></figure></article></main></div><script src="http://127.0.0.1:26475/assets/figplay.js"></script></body></html>'''
open(sys.argv[1],'w').write(html)
