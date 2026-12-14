import assert from 'node:assert/strict';import {safeLocalPath,videoDestination} from '../src/lib/safeNavigation.ts';
assert.equal(safeLocalPath('/espaces?space=1#test'),'/espaces?space=1#test');for(const s of ['//evil.invalid','/\\evil.invalid','/\tevil.invalid','https://evil.invalid','/a/..//evil.invalid',null,{}])assert.equal(safeLocalPath(s),null);
const id='abcdefghijk';for(const u of ['https://www.youtube.com/watch?v='+id,'https://youtu.be/'+id,'https://www.youtube.com/embed/'+id])assert.equal(videoDestination(u).embed,'https://www.youtube-nocookie.com/embed/'+id);
assert.equal(videoDestination('https://vimeo.com/123456').embed,'https://player.vimeo.com/video/123456');assert.equal(videoDestination('https://youtube.com.evil.invalid/embed/'+id).embed,null);assert.equal(videoDestination('https://evil.invalid/?youtube.com').embed,null);
for(const s of ['javascript:alert(1)','data:text/html,test','http://youtube.com/watch?v='+id,'https://user:pass@youtube.com/watch?v='+id])assert.equal(videoDestination(s),null);
console.log('PASS safe local redirects, strict video embed hosts and HTTPS-only links');
