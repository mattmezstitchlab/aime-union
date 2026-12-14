// Audit runtime-reachable front-end modules; fixture files may remain for tests only.
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,dirname,relative,extname} from 'node:path';
import ts from 'typescript';
const root=resolve('.'),seen=new Set(),violations=[];
const fixtureFiles=new Set(['src/lib/demo.ts','src/lib/collectiveDemo.ts','src/lib/commitmentExamples.ts','src/lib/professionExamples.ts','src/lib/universeExamples.ts','src/lib/vitrineProfiles.ts','src/components/DemoBanner.tsx','src/components/CollectiveBookingDemo.tsx','src/components/WeddingExampleInteractions.tsx']);
const forbidden=/Mode démonstration|Pré-remplir le compte démo|Simuler la demande|Essayer dans ONE|Exemple fictif|Camille & Étienne|Domaine de la Verrerie|demo@example\.com/;
function resolveImport(file,spec){
 if(!spec.startsWith('.'))return null;
 const raw=resolve(dirname(file),spec);
 const candidates=[raw,...(!extname(raw)?['.ts','.tsx','.js','.jsx'].map(e=>raw+e):[]),...(raw.endsWith('.js')?[raw.slice(0,-3)+'.ts',raw.slice(0,-3)+'.tsx']:[])];
 return candidates.find(p=>existsSync(p)&&statSync(p).isFile()&&/\.(?:[jt]sx?)$/.test(p))||null;
}
function walk(file){
 if(seen.has(file))return;seen.add(file);
 const name=relative(root,file).replaceAll('\\','/');
 if(fixtureFiles.has(name))violations.push('Fixture reachable: '+name);
 const source=readFileSync(file,'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
 function follow(spec){const p=resolveImport(file,spec);if(p)walk(p)}
 function visit(node){
  if(ts.isStringLiteral(node)||ts.isJsxText(node)||ts.isNoSubstitutionTemplateLiteral(node)||ts.isTemplateHead(node)||ts.isTemplateMiddle(node)||ts.isTemplateTail(node)){
   if(forbidden.test(node.text))violations.push('Known sample content: '+name+':'+node.text.slice(0,80));
  }
  if(ts.isImportDeclaration(node)&&ts.isStringLiteral(node.moduleSpecifier)){
   const clause=node.importClause,bindings=clause?.namedBindings;
   const onlyTypes=clause?.isTypeOnly||(!clause?.name&&bindings&&ts.isNamedImports(bindings)&&bindings.elements.length>0&&bindings.elements.every(e=>e.isTypeOnly));
   if(!onlyTypes)follow(node.moduleSpecifier.text);
  }
  if(ts.isExportDeclaration(node)&&!node.isTypeOnly&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))follow(node.moduleSpecifier.text);
  if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&node.arguments.length===1&&ts.isStringLiteral(node.arguments[0]))follow(node.arguments[0].text);
  ts.forEachChild(node,visit);
 }
 visit(ast);
}
walk(resolve('src/main.tsx'));
assert.ok(seen.size>60,'Expected full application import graph');
assert.deepEqual(violations,[]);
console.log('PASS '+seen.size+' runtime-reachable app modules: no known demo fixtures or sample literals');
console.log('This static check does not inspect hosted rows or prove every service is operational.');
