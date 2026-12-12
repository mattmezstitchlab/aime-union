import assert from 'node:assert/strict';import {validateResource,remainingCapacity} from '../api/_shop.js';
const raw={title:'Saxophone',category:'equipment',quantity:2,modes:[{mode:'sell',pricing:'fixed',priceCents:10000},{mode:'rent',pricing:'fixed',priceCents:2000},{mode:'lend',pricing:'free'}]};
assert.equal(validateResource(raw).modes[1].unit,'day');assert.equal(validateResource(raw).modes[2].priceCents,null);
assert.throws(()=>validateResource({...raw,quantity:0}));assert.throws(()=>validateResource({...raw,modes:[raw.modes[0],raw.modes[0]]}));assert.throws(()=>validateResource({...raw,modes:[{mode:'donate',pricing:'fixed',priceCents:1}]}));
const row=(start,end,status='active')=>({start,end,status,quantity:1});const a='2027-01-01T10:00:00Z',b='2027-01-01T11:00:00Z',c='2027-01-01T12:00:00Z';
assert.equal(remainingCapacity(2,[row(a,b),row(b,c)],a,c),1);assert.equal(remainingCapacity(2,[row(a,c),row(b,c)],a,c),0);assert.equal(remainingCapacity(2,[row(a,c,'cancelled')],a,c),2);assert.throws(()=>remainingCapacity(2,[],c,a));
console.log('PASS resource modes, pricing, shared capacity projection');
