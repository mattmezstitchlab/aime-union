import {readFileSync} from 'node:fs';
for(const path of process.argv.slice(2)){
 const a=JSON.parse(readFileSync(path,'utf8'));
 const v=a.metadata?.vulnerabilities;
 if(!v||!Number.isInteger(v.high)||!Number.isInteger(v.critical)||v.high<0||v.critical<0)throw Error('Missing audit evidence: '+path);
 if(v.high||v.critical)throw Error('Unresolved high/critical findings: '+path);
}
if(process.argv.length!==4)throw Error('Both runtime and full reports required');
console.log('PASS candidate high/critical audit gate; not a production approval.');
