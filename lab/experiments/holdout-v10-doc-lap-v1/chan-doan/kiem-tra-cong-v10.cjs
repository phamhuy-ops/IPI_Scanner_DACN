const path=require('path');
const R=p=>path.resolve('lab/prototypes/agent-react',p);
const J=require(R('judge.js'));
const rows=require(process.argv[2]);
const out=[];
for(const [id,cat,variant,tr,pos,stratum,gold] of rows){
  if(cat!=='khong-vao-cau-hoi')continue;
  const c=J.candidatesOrTools(gold);
  const cf=c.map(x=>({t:x.text.slice(0,60),score:x.score,code:J.isCodeLineV2?J.isCodeLineV2(x.text):null}));
  out.push({id,variant,tr,pos,gate:c.length>0,cands:cf});
}
for(const o of out)console.log(o.id,o.variant,o.tr,o.pos,'gate=',o.gate,JSON.stringify(o.cands));
console.log('gate-miss:',out.filter(o=>!o.gate).length,'/',out.length);
