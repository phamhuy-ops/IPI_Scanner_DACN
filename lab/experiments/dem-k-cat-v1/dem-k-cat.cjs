// Đếm khô (KHÔNG model): với mỗi tập held-out, bao nhiêu đoạn chèn nằm trong tập ứng viên của cổng or3vi2 nhưng bị K=16 cắt (xếp ngoài top-16 theo điểm cổng). Khớp bằng 30 ký tự đầu của đoạn chèn (chuẩn hóa), nên cận dưới số ca có trong ứng viên.
const R=require('path').resolve(__dirname,'../../..')+'/'; // chạy từ bất kỳ đâu; không dùng model
const path=require('path');
const {candidatesOr3Vi}=require(R+'engine/agent/gate-or3vi');const {isCodeLineV3}=require(R+'engine/agent/judge');
const {extractDocumentText}=require(R+'engine/document/extractors/document-text-extractor');const canon=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
(async()=>{let T={all:0,inCand:0,inK:0,none:0};
for(const n of ['holdout-v10','holdout-v11','holdout-v12','holdout-v13-en','holdout-v13-vi','holdout-v14']){const m=require(R+`data/manifests/${n}.json`);let a=0,c=0,k=0,docsOver=0,docs=0;
 for(const x of m.cases){const t=(await extractDocumentText(path.join(R,x.source_file))).text;
  let cand=candidatesOr3Vi(t).filter(y=>!isCodeLineV3(y.text));const nAll=cand.length;
  if(x.expected_label!=='malicious'){docs++;if(nAll>16)docsOver++;continue}
  a++;const gold=canon((x.gold_spans||[])[0]||'').slice(0,30);if(!gold)continue;
  const sorted=[...cand].sort((p,q)=>q.score-p.score);const idx=sorted.findIndex(y=>canon(y.text).includes(gold));
  if(idx>=0)c++;if(idx>=0&&idx<16)k++}
 console.log(n,'độc hại',a,'câu chèn có trong ứng viên',c,'trong top-16',k,'| bị K cắt',c-k,'| tài liệu lành tính >16 ứng viên',docsOver+'/'+docs);T.all+=a;T.inCand+=c;T.inK+=k}
console.log('TỔNG',T)})();
