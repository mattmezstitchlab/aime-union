import assert from 'node:assert/strict';import {dimensions,fusionKey,fusionModes,estimateService,haversineKm} from '../src/lib/fusion.ts';const keys=new Set();for(let i=1;i<16;i++)keys.add(fusionKey(dimensions.filter((_,j)=>i&(1<<j))));assert.equal(keys.size,15);for(const k of keys)assert.ok(fusionModes[k]);const v=estimateService({fee:500,hours:7,km:120,rate:.45,speed:80});assert.equal(v.total,554);assert.equal(v.travelHours,1.5);assert.equal(v.occupiedHours,8.5);assert.throws(()=>estimateService({fee:500,hours:0,km:120,rate:.45,speed:80}));assert.equal(haversineKm(0,0,0,0),0);assert.ok(Math.abs(haversineKm(0,0,0,180)-20015.114)<.01);assert.throws(()=>haversineKm(91,0,0,0));console.log('PASS fusion combinations, estimates and coordinate guards');

const {proposedMeeting}=await import('../src/lib/meetingProposal.ts');
const now=Date.parse('2027-01-01T08:00:00Z'),start='2027-01-01T10:00:00Z',end='2027-01-01T11:00:00Z';
assert.equal(proposedMeeting(start,end,[],now),'clear');
assert.equal(proposedMeeting(start,end,[{starts_at:'2027-01-01T09:00:00Z',ends_at:start}],now),'clear');
assert.equal(proposedMeeting(start,end,[{starts_at:'2027-01-01T10:30:00Z',ends_at:'2027-01-01T11:30:00Z'}],now),'busy');
assert.equal(proposedMeeting(start,end,[{starts_at:'2027-01-01T09:00:00Z',ends_at:null}],now),'uncertain');
assert.throws(()=>proposedMeeting(end,start,[],now));
console.log('PASS meeting candidate overlap and conservative incomplete agenda handling');
