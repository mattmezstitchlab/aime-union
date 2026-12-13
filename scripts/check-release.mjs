import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const read=p=>fs.readFileSync(p,'utf8');
if(process.argv.includes('--production')){console.error('NO GO production : recettes navigateur/auth hébergées, dépendances, admission atomique, médias, restauration et invitations non validés.');process.exit(1);}
const required=['.env.example','.gitignore','package-lock.json','dist/index.html','docs/RELEASE-UNION.md','.github/workflows/union-db-audit.yml','.github/workflows/union-auth-lab.yml','.github/workflows/union-browser-quality.yml','docs/UNION-RELEASE-CHECKPOINT.md'];
for(const p of required)if(!fs.existsSync(p))throw Error('Missing '+p);
const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).split('\n').filter(Boolean);
const forbidden=files.filter(p=>/(^|\/)(\.env(?:\..+)?|\.dev\.vars(?:\..+)?|backups|node_modules)(\/|$)/.test(p)&&p!=='.env.example');
if(forbidden.length)throw Error('Forbidden tracked files: '+forbidden.join(', '));
const config=read('.env.example');for(const k of ['VITE_SUPABASE_URL','VITE_SUPABASE_ANON_KEY','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY'])if(!config.includes(k+'='))throw Error('Missing variable '+k);
if(config.split('\n').some(l=>/^[A-Z_]+=.+/.test(l)&&!/^UNION_(PUBLIC_WEDDING|RELATION_PILOT)_ENABLED=false$/.test(l)))throw Error('Example must not include credentials');
const workflow=read('.github/workflows/union-preview-check.yml');if(!workflow.includes('npm run check:release')||!workflow.includes('npm run lint:hooks'))throw Error('Missing CI gate');
console.log('PASS preview structure only; not a production or merge approval.');
