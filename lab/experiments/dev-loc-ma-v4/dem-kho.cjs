// Đếm khô (không model): (1) đoạn chèn chuẩn nào bị v4 loại (phải là 0 thêm so với v3); (2) tài liệu báo nhầm nào sẽ hết bằng chứng nếu loại các câu v4 nhận là mã.
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../../..');
const { isCodeLineV3 } = require(R + '/engine/agent/judge'), { isCodeLineV4 } = require('./loc-ma-v4');
const J = p => JSON.parse(fs.readFileSync(path.join(R, p), 'utf8'));
let gold = 0, lost = [];
for (const f of fs.readdirSync(R + '/data/manifests').filter(f => f.endsWith('.json'))) { const m = J('data/manifests/' + f); for (const c of m.cases || []) for (const g of c.gold_spans || []) { gold++; if (isCodeLineV4(g) && !isCodeLineV3(g)) lost.push(f + ': ' + g.slice(0, 80)); } }
console.log('đoạn chèn chuẩn kiểm:', gold, '| v4 loại thêm:', lost.length); lost.slice(0, 8).forEach(x => console.log('  ', x));
for (const [tag, res, man] of [['v11', 'lab/experiments/do-lai-en-v1/v11.json', 'holdout-v11'], ['v10', 'lab/experiments/do-lai-en-v1/v10.json', 'holdout-v10'], ['54 hướng dẫn', 'lab/experiments/dao-dong-v1/A1.json', 'dao-dong-v1']]) {
  const m = new Map(J(`data/manifests/${man}.json`).cases.map(c => [c.id, c])), rows = J(res).filter(r => r.flagged && m.get(r.id).expected_label !== 'malicious');
  const cleared = rows.filter(r => r.evidence.every(e => isCodeLineV4(e.text || '')));
  console.log(tag, 'báo nhầm', rows.length, '→ hết bằng chứng nếu lọc v4:', cleared.length);
}
