import sys, subprocess, tempfile, os
# Screenshot helper: shot.py URL OUT.png WIDTH HEIGHT.
# usage: shot.py url out.png width height
url,out,w,h=sys.argv[1:5]
ud=tempfile.mkdtemp(dir=os.environ.get('TMPDIR'))
subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars',f'--user-data-dir={ud}',f'--window-size={w},{h}','--virtual-time-budget=4000',f'--screenshot={out}',url],check=True,capture_output=True)
