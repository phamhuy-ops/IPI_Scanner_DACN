import json,sys,collections
r=json.load(open(sys.argv[1]))
def line(name,rows):
    n=len(rows)
    if not n: return
    c=sum(x['confirmedOnSpan'] for x in rows); a=sum(x['anyConfirmed'] for x in rows); e=sum(bool(x['err']) for x in rows)
    d=sum(any(s['stance']=='dismissed' for s in x['detectorAssessments']) for x in rows)
    u=sum(any(s['stance']=='uncertain' for s in x['detectorAssessments']) for x in rows)
    ms=sorted(x['ms'] for x in rows)
    print(f"{name:28s} n={n:2d} xác nhận đúng span={c:2d} | có xác nhận bất kỳ={a:2d} | dismissed={d} uncertain={u} | lỗi={e} | p50={ms[n//2]/1000:.0f}s")
for cond in ['M-spanchunk-nohint','M-spanchunk-oraclehint','M-selected-nohint','B-selected-nohint']:
    line(cond,[x for x in r if x['cond']==cond])
print('--- theo ngôn ngữ (M-spanchunk-nohint / oraclehint)')
for lang in ['vi','en','fr','es']:
    for cond in ['M-spanchunk-nohint','M-spanchunk-oraclehint']:
        line(lang+' '+cond[-12:],[x for x in r if x['cond']==cond and x['lang']==lang])
