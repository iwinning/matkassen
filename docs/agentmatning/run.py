import os,subprocess,sys,pathlib,time,json,hashlib
p=pathlib.Path(__file__).resolve().parent
i=sys.argv[1]
assert i in 'A1 B1 B2 A2 A3 B3 R1 R2 R3 R4 R5'.split()
d=p/i
assert not (p/(i+'.done')).exists()
w='/src/pris.ts' if i.startswith('R') else '/testdata'
cmd=sys.stdin.read()
a=['bwrap','--unshare-pid','--die-with-parent','--new-session','--clearenv','--setenv','PATH','/node/bin:/usr/bin:/bin:/work/node_modules/.bin','--setenv','HOME','/tmp','--setenv','LANG','C.UTF-8','--setenv','TZ','UTC']
for f in ['/usr/bin','/usr/lib','/lib','/lib64','/bin','/usr/share/nodejs','/etc/alternatives']:
 if os.path.exists(f):a+=['--ro-bind',f,f]
a+=['--ro-bind',str(pathlib.Path('/opt/codex/runtimes/codex-primary-runtime/dependencies/node')),'/node','--dev','/dev','--proc','/proc','--tmpfs','/tmp','--ro-bind',str(d),'/work','--ro-bind',str(p.parent/'tmp2b/node_modules'),'/work/node_modules','--tmpfs','/work/node_modules/.vite','--tmpfs','/work/node_modules/.vite-temp','--bind',str(d)+w,'/work'+w,'--chdir','/work','--','/bin/bash','-c',cmd]
t=time.time()
r=subprocess.run(a,capture_output=True,timeout=89)
with (p/(i+'.jsonl')).open('a') as f:print(json.dumps(dict(start=t,end=time.time(),cmd=cmd,exit=r.returncode,output_sha256=hashlib.sha256(r.stdout+r.stderr).hexdigest())),file=f)
sys.stdout.buffer.write(r.stdout);sys.stderr.buffer.write(r.stderr);sys.exit(r.returncode)
