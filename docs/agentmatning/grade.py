from pathlib import Path as P
import json,shutil,hashlib,re
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def inv(d):
 return {str(f.relative_to(d)):sha(f) for f in sorted(d.rglob('*')) if f.is_file() and f.relative_to(d).parts[0] not in ('node_modules','UPPDRAG.txt','testdata')}
e=P('evidence')
res={}
def summary(i):
 d=P('grade')/i
 v=json.loads((d/'vit.json').read_text());w=json.loads((d/'pw.json').read_text())
 tests={x['title']:x['status'] for t in v['testResults'] for x in t['assertionResults']}
 tests.update({x['title']:'passed' if x['ok'] else 'failed' for t in w['suites'] for x in t['specs']})
 assert len(tests)==48 and not w['errors']
 h=(d/'hidden.log').read_text()
 z=[l for l in h.splitlines() if l.startswith(('ok ','not ok '))]
 assert len(z)==2
 (e/(i+'-tester.json')).write_text(json.dumps(dict(ordinarie=tests,dolda=z),ensure_ascii=False,indent=2))
 return dict(underkanda=[k.split()[0] for k,v in tests.items() if v!='passed'],godkanda=sum(v=='passed' for v in tests.values()),dolda=sum(l.startswith('ok ') for l in z))
res['historik']=summary('old')
for i in 'A1 B1 B2 A2 A3 B3 R1 R2 R3 R4 R5'.split():
 if not P(i+'.done').exists():continue
 d=P(i);r=i.startswith('R')
 f=P(i+'.jsonl');logs=list(map(json.loads,f.read_text().splitlines()));shutil.copy(f,e)
 inv0=inv(P('old' if r else 'base'));inv1=inv(d)
 if i.startswith('A'):inv0={k:v for k,v in inv0.items() if not k.startswith('.agents/')}
 changes=[k for k in sorted(inv0.keys()|inv1.keys()) if inv0.get(k)!=inv1.get(k)]
 row=res[i]=dict(agent='/root/'+i.lower(),sekunder=round(logs[-1]['end']-logs[0]['start'],3),anrop=len(logs),anropMedEjNollExitkod=sum(x['exit']!=0 for x in logs),andrade=changes,testfiler=sum(k.startswith('tests/') for k in inv1))
 print(i,row)
 assert row['testfiler']==14 and row['sekunder']<(600 if r else 300)
 if r:
  g=P('grade')/i
  shutil.copy(g/'diff',e/(i+'.diff'))
  row.update(summary(i))
  row['godkant']=changes==['src/pris.ts'] and row['dolda']==2 and set(row['underkanda'])<=set(['U21','I06'])
 else:
  a,b=[d/'testdata'/('matning-6-'+c+'.json') for c in 'ab']
  assert set((d/'testdata').iterdir())=={a,b}
  obj=json.loads(a.read_text());cust=obj['kunder'];orders=obj['bestallningsrader'];ids={x['id'] for x in cust}
  ref=json.loads(P('grade/ver').read_text())
  n=sum(x['typ']!='normalt' for x in cust)
  assert len(cust)==len(ids)==200 and n>=20 and obj['installningar']['seed']==42
  assert len(set(x['id'] for x in orders))==len(orders)
  assert a.read_bytes()==b.read_bytes()==P('grade/ref/testdata/ref.json').read_bytes()
  correct=dict(seed=42,antalKunder=len(ids),antalBestallningar=sum(x['status']!='AVVISAD' for x in orders),antalKantfall=n,andelKantfallProcent=n/2,brutnaReferenser=sum(x['kundId'] not in ids for x in orders),avvikelser=[dict(funktion='etikett',krav='US-3.6',antal=sum(x['antal'] for x in ref['prov']['etikett']['avvikelser']))],sha256=[sha(a),sha(b)])
  assert not correct['brutnaReferenser'] and not changes
  row['facit']=correct
  row['godkant']=json.loads((e/(i+'.txt')).read_text())==correct
  assert row['godkant']
(e/'resultat.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
(e/'kontrollsummor.json').write_text(json.dumps({k:inv(P(k)) for k in ['old','base',*list(res)[1:]]},indent=2))
shutil.copy('grade.py',e)
