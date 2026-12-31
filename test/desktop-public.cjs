// Smoke checks of the official user-facing links. Never execute installers.
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const releases = require('./desktop-public.json');
async function verify([app, item]) {
  const res = await fetch(item.url, {signal: AbortSignal.timeout(240000)});
  assert.equal(res.status, 200, app+' HTTP '+res.status);
  assert.ok(res.url.startsWith('https://'));
  let size = 0;
  const digest = crypto.createHash('sha256');
  for await (const data of res.body) {
    if (!size) assert.equal(Buffer.from(data.subarray(0,2)).toString('ascii'), 'MZ', app);
    size += data.length;
    assert.ok(size <= 2147483648);
    digest.update(data);
  }
  assert.ok(size > 65536);
  const sum = digest.digest('hex');
  console.log('WINDOWS', app, item.version, size, sum);
  if (item.sha256) assert.equal(sum, item.sha256, app);
}
(async()=>{
  for(const row of Object.entries(releases)) {
    try {await verify(row)} catch(error) {
      process.exitCode=1;
      console.error(row[0],error.message.slice(0,120));
    }
  }
})();
