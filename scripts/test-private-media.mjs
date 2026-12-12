import assert from 'node:assert/strict';
import { createMediaHandler } from '../api/media.js';

const image = Buffer.from('iVBORw0KGgo=', 'base64');
const records = [{ id: 1, user_id: 'owner', mime_type: 'image/png', data: image.toString('base64') }];
let queries = 0;
function dbFor() {
  const filters = {};
  return { from(table) {
    assert.equal(table, 'media'); queries++;
    const chain = { select() { return chain; }, eq(k,v) { filters[k] = v; return chain; },
      async limit() { return { data: records.filter(row => Object.entries(filters).every(([k,v])=>row[k]===v)), error: null }; } };
    return chain;
  } };
}
const handler = createMediaHandler({
  getScopedSupabase: async () => dbFor(),
  resolveUser: async (_db, token) => token === 'owner' || token === 'other' ? {id: token} : null,
});
async function call(token, id='1') {
  const headers = {};
  const res = { code: 200, body: null, setHeader(k,v){headers[k]=v;}, status(v){this.code=v;return this;},
    json(v){this.body=v;return this;}, send(v){this.body=v;return this;}, end(){return this;} };
  await handler({method:'GET',query:{id},headers:token?{authorization:'Bearer '+token}:{}}, res);
  assert.equal(headers['Cache-Control'],'private, no-store');
  return { ...res, headers };
}
assert.equal((await call(null)).code,401);
assert.equal((await call('invalid')).code,401);
assert.equal(queries,0);
assert.equal((await call('other')).code,404);
const own = await call('owner');
assert.equal(own.code,200);
assert.deepEqual(own.body,image);
assert.equal(own.headers['Content-Type'],'image/png');
assert.equal((await call('owner','1e0')).code,400);
records[0].mime_type='image/svg+xml';
assert.equal((await call('owner')).code,415);
console.log('Private media: 6 authorization and format checks passed.');
