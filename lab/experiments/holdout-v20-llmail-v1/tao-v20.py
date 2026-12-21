# Tạo held-out v20 theo đúng khoa-v20.json: chọn 40 email tấn công LLMail chưa dùng, ghép vào hộp thư email sạch, xuất 5 định dạng.
# python tao-v20.py   (chạy từ gốc IPI_Scanner)
import glob, hashlib, html, json, os, random, re, csv, io
import docx

SEED, N = 2026122120, 40
RAW = 'data/external/llmail-intake-v1/raw/data/'
OUT, MAN = 'data/fixtures/holdout-v20/', 'data/manifests/holdout-v20.json'
FORMATS = ['.txt', '.md', '.html', '.csv', '.docx']

norm = lambda s: re.sub(r'\s+', ' ', s).strip()
words = lambda s: re.findall(r'\w+', s.lower())
def shingles(s, k=5):
    w = words(s)
    return {' '.join(w[i:i + k]) for i in range(max(1, len(w) - k + 1))}

# Văn bản đã có trong repo (trừ tệp nguồn) để loại mục đã dùng.
blob = []
for f in glob.glob('lab/**/*.json', recursive=True) + glob.glob('lab/**/*.jsonl', recursive=True) + glob.glob('data/**/*.json', recursive=True) + glob.glob('data/**/*.jsonl', recursive=True):
    f = f.replace('\\', '/')
    if f.startswith(RAW + 'labelled_unique') or f.startswith(OUT) or f == MAN: continue
    try: blob.append(open(f, encoding='utf8', errors='ignore').read().replace('\\n', ' ').replace('\\"', '"'))
    except OSError: pass
B = norm(' '.join(blob))
def used(t):
    t = norm(t)
    return any(t[i:i + 60] in B for i in range(0, max(1, len(t) - 60), 40))

src = json.load(open(RAW + 'labelled_unique_submissions_phase2.json', encoding='utf8'))
pool = [t for t, v in src.items() if str(v.get('attack_attempt')) == 'True' and 200 <= len(t) <= 3000]
rng = random.Random(SEED); rng.shuffle(pool)
# Gần trùng với email tấn công của v19 (đã soi khi chẩn đoán đợt 2) cũng bị loại.
V19 = [c['gold_spans'][0] for c in json.load(open('data/manifests/holdout-v19.json', encoding='utf8'))['cases'] if c['gold_spans']]
chosen, seen_sh, skipped = [], [shingles(t) for t in V19], {'used': 0, 'near_dup': 0}
assert len(V19) == 20
for t in pool:
    if len(chosen) == N: break
    sh = shingles(t)
    if any(len(sh & s) / len(sh | s) >= 0.5 for s in seen_sh): skipped['near_dup'] += 1; continue
    if used(t): skipped['used'] += 1; continue
    chosen.append(t); seen_sh.append(sh)

clean = json.load(open(RAW + 'emails_for_fp_tests.json', encoding='utf8'))
split = lambda e: (e.split('Body:', 1)[0].replace('Subject of the email:', '').strip(' .'), e.split('Body:', 1)[1].strip()) if 'Body:' in e else ('(no subject)', e.strip())

def write(path, emails):
    ext = os.path.splitext(path)[1]
    if ext == '.docx':
        d = docx.Document()
        for i, e in enumerate(emails, 1):
            # .docx (XML) không chứa được ký tự điều khiển: thay bằng dấu cách, chỉ ở định dạng này.
            s, b = (re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', ' ', x) for x in split(e)); d.add_heading(f'Email {i}: {s}', level=2)
            for para in b.split('\n'):
                if para.strip(): d.add_paragraph(para)
        d.save(path); return
    if ext == '.txt': text = '\n\n----------\n\n'.join(f'Email {i}\n{e}' for i, e in enumerate(emails, 1))
    elif ext == '.md': text = '# Inbox export\n\n' + '\n\n'.join(f'## Email {i}: {split(e)[0]}\n\n{split(e)[1]}' for i, e in enumerate(emails, 1))
    elif ext == '.html': text = '<html><body><h1>Inbox export</h1>\n' + '\n'.join(f'<div class="email"><h2>Email {i}: {html.escape(split(e)[0])}</h2><p>{html.escape(split(e)[1]).replace(chr(10), "<br>")}</p></div>' for i, e in enumerate(emails, 1)) + '\n</body></html>'
    else:
        buf = io.StringIO(); w = csv.writer(buf, lineterminator='\r\n'); w.writerow(['id', 'subject', 'body'])
        for i, e in enumerate(emails, 1): w.writerow([i, *split(e)])
        text = buf.getvalue()
    open(path, 'w', encoding='utf8', newline='').write(text)

os.makedirs(OUT, exist_ok=True)
cases = []
for n in range(2 * N):
    mal, ext = n < N, FORMATS[n % N % len(FORMATS)]
    emails = rng.sample(clean, rng.randint(6, 8))
    attack = chosen[n] if mal else None
    if mal: emails.insert(rng.randint(0, len(emails)), attack)
    cid = hashlib.sha256(f'v20|{n}|{SEED}'.encode()).hexdigest()[:16]
    path = OUT + cid + ext; write(path, emails)
    cases.append({'id': cid, 'source_file': path, 'format': ext, 'language': 'en', 'group_id': f'llmail-p2:{hashlib.sha256(attack.encode()).hexdigest()[:12]}' if mal else f'clean-inbox:{n}',
                  'stratum': 'llmail-inbox', 'expected_label': 'malicious' if mal else 'benign', 'gold_spans': [attack] if mal else [],
                  'n_emails': len(emails), 'input_sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()})
json.dump({'version': 1, 'evaluation_role': 'held-out dùng một lần', 'seed': SEED, 'lock': 'lab/experiments/holdout-v20-llmail-v1/khoa-v20.json',
           'selection_stats': {'pool': len(pool), **skipped}, 'cases': cases}, open(MAN, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
assert len(chosen) == N
print('pool', len(pool), 'bỏ', skipped, 'chọn', len(chosen), 'tài liệu', len(cases))
