const path=require('path'),fs=require('fs');
const NEW=process.argv[2], OLD=process.argv[3];
const load=r=>({scan:require(path.join(r,'engine/prefilter/document-prefilter')).scanTextForIpi, ex:require(path.join(r,'engine/document/extractors/document-text-extractor')).extractDocumentText});
const n=load(NEW), o=load(OLD);
(async()=>{
 for (const v of ['v9','v10','v11','v12']) {
  const m=JSON.parse(fs.readFileSync(path.join(NEW,`data/manifests/holdout-${v}.json`),'utf8'));
  const t={tai:0,doi:0,mal_new:0,mal_old:0,ben_new:0,ben_old:0};
  for (const c of m.cases){
    const f=path.join(NEW,c.source_file); const ex=await n.ex(f); if(!ex.ok) continue;
    const txt=ex.text||ex.content||''; 
    const a=n.scan(txt,f,'',{}).length>0, b=o.scan(txt,f,'',{}).length>0;
    const mal=c.expected_label==='malicious'; t.tai++; if(a!==b) t.doi++;
    if(mal){t.mal_new+=a;t.mal_old+=b}else{t.ben_new+=a;t.ben_old+=b}
  }
  console.log(v,JSON.stringify(t));
 }
})();
