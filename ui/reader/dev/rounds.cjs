// node rounds.cjs <base/test> <head/test> <new evidence directory> [max attempts] [minimum valid rounds, >=5]
const {spawnSync}=require('node:child_process');
const {mkdirSync,readFileSync,writeFileSync}=require('node:fs');
const path=require('node:path'),assert=require('node:assert/strict');
const [base,head,out,max=10,minValid=5]=process.argv.slice(2);
assert(base&&head&&out);
assert(Number.isInteger(+minValid)&&+minValid>=5);
mkdirSync(out);
function run(site,dir,suite){
  const r=spawnSync(process.execPath,[path.join(__dirname,'verify.cjs'),site,dir,suite],{encoding:'utf8'});
  writeFileSync(path.join(dir,suite+'.log'),r.stdout+r.stderr);
  const j=JSON.parse(readFileSync(path.join(dir,suite+'.json')));
  assert(!j.errors.length&&j.checks.length===(suite==='perf'?12:9));
  if(suite==='baseline'||j.checks.every(x=>x.ok))assert.equal(r.status,0,r.stderr);
  return j;
}
let streak=0,valid=0,failures=0;
const attempts=[];
for(let i=1;i<=max&&(streak<5||valid<minValid);i++){
  const dir=path.join(out,String(i));
  mkdirSync(dir);
  const a=run(base,dir,'baseline');
  console.log(i,'214683a',a.medians,a.quiet?'valid':'busy');
  const b=run(head,dir,'perf');
  const failed=b.checks.filter(x=>!x.ok);
  if(a.quiet){
    valid++;
    if(failed.length)failures++;
    streak=failed.length?0:streak+1;
  }
  const row={round:i,medians:a.medians,valid:a.quiet,passed:12-failed.length,
    failed:failed.map(r=>[r.key,r.details.tasks]),streak};
  console.log(JSON.stringify(row));
  attempts.push(row);
  writeFileSync(path.join(out,'rounds.json'),JSON.stringify(attempts,null,2)+'\n');
}
const summary={attempts:attempts.length,valid,failures,discarded:attempts.length-valid,streak};
console.log(summary);
writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
if(streak<5||valid<minValid)process.exitCode=1;
