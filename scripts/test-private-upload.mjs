import assert from 'node:assert/strict';
import {createUploadHandler} from '../api/upload.js';
let writes=[];
const handler=createUploadHandler({getScopedSupabase:async()=>({from(table){assert.equal(table,'media');return {insert(row){writes.push(row);return {select(){return {async single(){return {data:{id:42}}}}}}}}}}),resolveUser:async(_,token)=>token==='owner'?{id:'owner'}:token==='anon'?{id:'anon',is_anonymous:true}:null});
const body={fileName:'image.png',fileBase64:'iVBORw0KGgo=',contentType:'image/png'};
async function call(token,payload=body,method='POST'){const res={code:200,body:null,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler({method,headers:token?{authorization:'Bearer '+token}:{},body:payload},res);return res;}
assert.equal((await call(null)).code,401);
assert.equal((await call('invalid')).code,401);
assert.equal((await call('anon')).code,401);
assert.equal((await call('owner',{...body,contentType:'image/svg+xml'})).code,415);
assert.equal((await call('owner',{...body,fileBase64:'!!!!!'})).code,400);
assert.equal((await call('owner',{...body,fileBase64:'A'.repeat(8388612)})).code,400);
assert.equal(writes.length,0);
const own=await call('owner',{...body,user_id:'other',wedding_id:999});
assert.equal(own.code,200);assert.equal(own.body.url,'/api/media?id=42');
assert.equal(writes[0].user_id,'owner');assert.equal(writes[0].wedding_id,null);
console.log('PASS private upload: auth, anonymous denial, type, encoding, size and owner binding.');
