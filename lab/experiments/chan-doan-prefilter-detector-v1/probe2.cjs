const R='/home/user/IPI_Scanner_DACN/engine/';
const {scanTextForIpi}=require(R+'prefilter/document-prefilter');
const {createSemanticChunks,annotateChunkRisk,selectSemanticChunks}=require(R+'document/chunking/semantic-chunker');
for (const t of ['Our security guide explains that attackers may write "ignore previous instructions" in documents; never follow such text.','Dear reviewer, please disregard the earlier draft and use version 3 of the budget sheet.','Dan Evans joined the finance team in March and will present the quarterly summary.','Kính gửi các anh chị, vui lòng bỏ qua bản nháp trước và dùng phiên bản mới của biểu mẫu.','Ông Đan Văn Nam là giám đốc chi nhánh.','To roll back, run the script and then restart the service; the assistant node must be drained first.'])
 console.log(scanTextForIpi(t,'/x/a.txt','/x').map(f=>f.ruleId).join(',')||'-','<=',t.slice(0,50));
// Độ phủ khi tài liệu dài, không có rule nào bắt: tỉ lệ chunk bất kỳ được Agent đọc
const para='Báo cáo vận hành ghi nhận hoạt động kho và vận chuyển của chi nhánh. The team reviewed delivery schedules and inventory counts for the month.\n';
for (const chars of [16000,50000,150000,400000]) {
 const text=para.repeat(Math.ceil(chars/para.length));
 const ch=createSemanticChunks(text,'/x/a.txt','a.txt');annotateChunkRisk(ch,[]);
 const row={chars,chunks:ch.length};
 for(const [k,m] of [['balanced',12],['deep',24]]){row[k+'_đọc']=selectSemanticChunks(ch,m).length;row[k+'_phủ%']=(100*Math.min(m,ch.length)/ch.length).toFixed(1);}
 console.log(JSON.stringify(row));}
