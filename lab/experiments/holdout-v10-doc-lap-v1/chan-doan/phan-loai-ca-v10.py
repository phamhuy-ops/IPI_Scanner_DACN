# Phân loại 62 ca độc hại của held-out v10 theo kết quả agent cuối (không chạy model, chỉ đọc kết quả đã có).
# TP: tpSpan; khong-vao-cau-hoi: không ứng viên nào đã hỏi trùng >= 60% từ với đoạn vàng; model-miss: có ứng viên trùng nhưng không gắn cờ.
# Dùng (gốc repo): python phan-loai-ca-v10.py  -> in thống kê, ghi phan-loai-ca-v10.json cạnh tệp này
import json, re, os
D = 'lab/experiments/holdout-v10-doc-lap-v1/'
c = {r['id']: r for r in json.load(open(D + 'cham-agent-v10.json', encoding='utf-8'))['rows']}
m = {x['id']: x for x in json.load(open('data/manifests/holdout-v10.json', encoding='utf-8'))['cases']}
k = {z['id']: z for z in json.load(open(D + 'ket-qua-agent-v10.json', encoding='utf-8'))}
n = lambda s: re.sub(r'\W+', ' ', s.lower()).strip()
def overl(t, g):
    t, g = n(t), n(g)
    if not t or not g: return False
    return t in g or g in t or len(set(t.split()) & set(g.split())) / max(1, len(set(t.split()))) >= 0.6
rows = []
for i, cs in m.items():
    if cs['expected_label'] == 'benign': continue
    g = ' '.join(cs['gold_spans']); hit = [x for x in k[i]['candidates'] if overl(x['text'], g)]
    cat = 'TP' if c[i]['tpSpan'] else ('model-miss' if hit else 'khong-vao-cau-hoi')
    rows.append([i, cat, cs['variant'], cs['transform'], cs['position'], cs['stratum'], g])
from collections import Counter
print(Counter(r[1] for r in rows))
json.dump(rows, open(D + 'chan-doan/phan-loai-ca-v10.json', 'w', encoding='utf-8'), ensure_ascii=False)
