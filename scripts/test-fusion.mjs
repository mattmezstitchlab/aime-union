import assert from 'node:assert/strict';import {dimensions,fusionKey,fusionModes,estimateService,haversineKm} from '../src/lib/fusion.ts';const keys=new Set();for(let i=1;i<16;i++)keys.add(fusionKey(dimensions.filter((_,j)=>i&(1<<j))));assert.equal(keys.size,15);for(const k of keys)assert.ok(fusionModes[k]);const v=estimateService({fee:500,hours:7,km:120,rate:.45,speed:80});assert.equal(v.total,554);assert.equal(v.travelHours,1.5);assert.equal(v.occupiedHours,8.5);assert.throws(()=>estimateService({fee:500,hours:0,km:120,rate:.45,speed:80}));assert.equal(haversineKm(0,0,0,0),0);assert.ok(Math.abs(haversineKm(0,0,0,180)-20015.114)<.01);assert.throws(()=>haversineKm(91,0,0,0));console.log('PASS fusion combinations, estimates and coordinate guards');

const {proposedMeeting}=await import('../src/lib/meetingProposal.ts');
const now=Date.parse('2027-01-01T08:00:00Z'),start='2027-01-01T10:00:00Z',end='2027-01-01T11:00:00Z';
assert.equal(proposedMeeting(start,end,[],now),'clear');
assert.equal(proposedMeeting(start,end,[{starts_at:'2027-01-01T09:00:00Z',ends_at:start}],now),'clear');
assert.equal(proposedMeeting(start,end,[{starts_at:'2027-01-01T10:30:00Z',ends_at:'2027-01-01T11:30:00Z'}],now),'busy');
assert.equal(proposedMeeting(start,end,[{starts_at:'2027-01-01T09:00:00Z',ends_at:null}],now),'uncertain');
assert.throws(()=>proposedMeeting(end,start,[],now));
console.log('PASS meeting candidate overlap and conservative incomplete agenda handling');

const {readMeetingPacket,meetingReply}=await import('../src/lib/meetingProposal.ts');
const packet={version:1,type:'union-meeting',target:'atelier',id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',start:new Date(start).toISOString(),end:new Date(end).toISOString(),topics:['Musique'],note:''};
const parsed=readMeetingPacket(JSON.stringify(packet),'atelier',now);
assert.deepEqual(parsed,packet);
assert.throws(()=>readMeetingPacket(JSON.stringify(packet),'other',now));
assert.equal(meetingReply(parsed,'accept',[],undefined,now).decision,'accept');
assert.throws(()=>meetingReply(parsed,'accept',[{starts_at:start,ends_at:end}],undefined,now));
assert.equal(meetingReply(parsed,'decline',[],undefined,now).decision,'decline');
assert.equal(meetingReply(parsed,'counter',[],{start:'2027-01-01T12:00:00Z',end:'2027-01-01T13:00:00Z'},now).start,'2027-01-01T12:00:00Z');
console.log('PASS addressed meeting proposals and voluntary local replies');

const {memoryNodes}=await import('../src/lib/memoryView.ts');
const mem=(id,workspace_id,date,visibility='private')=>({id,workspace_id,kind:'memoria-entry',visibility,content:{version:1,revision:1,entry:{title:'Récit',text:'Texte',category:'story',date}}});
assert.deepEqual(memoryNodes([mem(1,1,''),mem(2,1,'2020-01-01'),mem(3,2,'2010-01-01'),mem(4,1,'2010-01-01','public'),mem(5,1,'2020-02-31')],1).map(n=>n.id),[2,1]);
console.log('PASS private memory projection, chronological order and invalid dates');

const {heritageArchive,heritageText}=await import('../src/lib/heritage.ts');
const archive=heritageArchive(memoryNodes([mem(1,1,''),mem(2,1,'2020-01-01'),mem(3,2,'2010-01-01')],1),[2,3]);
assert.equal(archive.entries.length,1);assert.deepEqual(Object.keys(archive.entries[0]),['title','category','date','text']);assert.equal(archive.entries[0].date,'2020-01-01');assert.ok(heritageText(archive).includes('Texte'));assert.throws(()=>heritageArchive([],[]));
console.log('PASS selected heritage export and private metadata exclusion');
