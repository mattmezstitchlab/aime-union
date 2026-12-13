// Informational preview audit; release gate stays fail-closed.
import {readFileSync} from 'node:fs';
for(const file of process.argv.slice(2)){
 try{
  const a=JSON.parse(readFileSync(file,'utf8'));
  if(!a.metadata?.vulnerabilities||!a.vulnerabilities)throw Error('Audit result unavailable');
  console.log(file,JSON.stringify(a.metadata.vulnerabilities));
  for(const [name,v] of Object.entries(a.vulnerabilities).sort(([a],[b])=>a.localeCompare(b))){
   const ids=(v.via||[]).flatMap(x=>typeof x==='string'?[x]:[String(x.source||x.name||'advisory')]);
   const fix=v.fixAvailable;
   console.log(JSON.stringify({name,severity:v.severity,direct:v.isDirect,range:v.range,via:ids,fix:typeof fix==='object'?{name:fix.name,version:fix.version,major:fix.isSemVerMajor}:fix}));
  }
  if(a.metadata.vulnerabilities.high||a.metadata.vulnerabilities.critical)console.log('::warning::'+file+' contains high or critical findings. Production approval remains blocked.');
 }catch{console.log('::warning::'+file+' unavailable or invalid; absence of evidence is not a clean audit.')}
}
