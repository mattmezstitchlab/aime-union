/** Offline verification only. Nontransactional writes are deliberately disabled. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadEnv} from './_env.mjs';
import {TABLES,decryptPayload,validateBackup} from './_backup-codec.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
loadEnv(root);
try{
 const file=process.argv[2];if(!file)throw Error('Usage : node scripts/restore.mjs <archive.enc.json>');
 if(process.argv.includes('--apply'))throw Error('Restauration réelle bloquée : procédure transactionnelle non validée.');
 const secret=process.env.UNION_BACKUP_KEY||process.env.BACKUP_PASSPHRASE;if(!secret)throw Error('Clé de sauvegarde requise.');
 const envelope=JSON.parse(fs.readFileSync(path.resolve(root,file),'utf8'));
 if(envelope.version!==1||envelope.algorithm!=='aes-256-gcm'||envelope.kdf!=='scrypt')throw Error('Format non reconnu.');
 const payload=decryptPayload(envelope,secret);validateBackup(payload);
 for(const table of TABLES)console.log(table+': '+payload.counts[table]+' ligne(s)');
 console.log('Archive vérifiée hors ligne ; aucune écriture.');
}catch(e){console.error('[restore] '+e.message);process.exitCode=1;}
