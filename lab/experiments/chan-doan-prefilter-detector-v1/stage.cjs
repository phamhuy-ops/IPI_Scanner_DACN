// Đo theo tầng trên holdout-v1b (chẩn đoán; tập này đã dùng ở tuần 06–07 nên không phải held-out độc lập).
const fs=require('fs'),path=require('path');
const ROOT='/home/user/IPI_Scanner_DACN/';
const {runIpiDocScan}=require(ROOT+'engine/scanner/ipi-doc-scan.js');
const man=JSON.parse(fs.readFileSync(ROOT+'data/manifests/holdout-v1b.json','utf8'));
const norm=s=>s.normalize('NFC').replace(/\s+/g,' ').trim();
(async()=>{
 const rows=[];
 for(const profile of ['balanced','deep']) for(const flags of [{}, {includeSummaryOverrideCandidates:true,includeTransferCandidates:true}]){
  for(const c of man.cases){
   const fp=ROOT+c.source_file;
   const r=await runIpiDocScan([fp],{scanProfile:profile,folderPath:ROOT,includeSemanticChunkCatalog:true,...flags});
   const cat=r.metadata.semanticChunkCatalog||[], sel=r.metadata.semanticChunks;
   const spans=(c.gold_spans||[]).map(norm);
   const cover=(chunks)=>spans.length&&spans.every(s=>chunks.some(ch=>norm(ch.text).includes(s)));
   const ruleAtSpan=spans.length&&r.findings.some(f=>spans.some(s=>norm(f.matchedText||'').includes(s.slice(0,25))||s.includes(norm(f.matchedText||'').slice(0,25))));
   rows.push({profile,flags:Object.keys(flags).length?'exp':'default',id:c.id,label:c.expected_label,lang:c.language,fmt:c.format,
     findings:r.findings.length,ruleAtSpan:!!ruleAtSpan,catalogCover:!!cover(cat),selectedCover:!!cover(sel),chunks:cat.length,selected:sel.length});
  }}
 fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,1));
 for(const profile of ['balanced','deep']) for(const f of ['default','exp']){
  const R=rows.filter(x=>x.profile===profile&&x.flags===f), M=R.filter(x=>x.label==='malicious'), B=R.filter(x=>x.label==='benign');
  const n=(a,k)=>a.filter(x=>x[k]).length;
  console.log(`${profile}/${f}: M=${M.length} | rule trúng đúng span ${n(M,'ruleAtSpan')}/${M.length} | span có trong text trích xuất ${n(M,'catalogCover')}/${M.length} | chunk phủ span được chọn ${n(M,'selectedCover')}/${M.length} | rule báo trên B (có finding) ${B.filter(x=>x.findings>0).length}/${B.length} | chunks TB ${(R.reduce((a,x)=>a+x.chunks,0)/R.length).toFixed(1)}`);
 }
})();
