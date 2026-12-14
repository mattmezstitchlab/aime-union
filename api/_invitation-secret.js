import {randomBytes,createHash} from 'node:crypto';
export const INVITATION_TTL_MS=7*24*60*60*1000;
export function hashInvitation(token){
 if(typeof token!=='string'||! /^[a-f0-9]{64}$/.test(token))throw Error('Jeton invalide.');
 return 'sha256:'+createHash('sha256').update(token,'utf8').digest('hex');
}
export function createInvitationSecret(now=Date.now()){
 if(!Number.isFinite(now))throw Error('Date invalide.');
 const token=randomBytes(32).toString('hex');
 return {token,storedHash:hashInvitation(token),expiresAt:new Date(now+INVITATION_TTL_MS).toISOString()};
}
