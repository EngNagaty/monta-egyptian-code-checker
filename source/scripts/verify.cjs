const {spawnSync}=require('node:child_process');const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
const tests=fs.readdirSync(path.join(root,'tests')).filter(name=>name.endsWith('.test.cjs')).map(name=>'tests/'+name);
const commands=[['scripts/validate-rules.cjs'],['--test','--test-reporter=tap',...tests],['scripts/accuracy.cjs'],['scripts/build.cjs']];
const results=[];
for(const args of commands){
 const result=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8'});
 results.push({command:['node',...args],exit_code:result.status,stdout:result.stdout,stderr:result.stderr});
 console.log(args[0]+': '+(result.status===0?'PASS':'FAIL'));
 if(result.status!==0){console.log(result.stdout);console.error(result.stderr);process.exitCode=1;break;}
}
fs.mkdirSync(path.join(root,'artifacts'),{recursive:true});
fs.writeFileSync(path.join(root,'artifacts/verification.json'),JSON.stringify({results,passed:results.length===commands.length&&results.every(r=>r.exit_code===0)},null,2)+'\n');
