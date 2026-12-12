import assert from 'node:assert/strict';import {createInvitationSecret,hashInvitation,INVITATION_TTL_MS} from '../api/_invitation-secret.js';
const now=Date.now(),a=createInvitationSecret(now),b=createInvitationSecret(now);
assert.notEqual(a.token,b.token);assert.match(a.token,/^[a-f0-9]{64}$/);assert.match(a.storedHash,/^sha256:[a-f0-9]{64}$/);assert.equal(hashInvitation(a.token),a.storedHash);assert.equal(Date.parse(a.expiresAt),now+INVITATION_TTL_MS);assert.throws(()=>hashInvitation('legacy-token'));console.log('PASS invitation secret contract; collaboration remains closed');
