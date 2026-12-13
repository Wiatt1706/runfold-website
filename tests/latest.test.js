const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('../api/latest')

const repo = 'Wiatt1706/runfold'
const prefix = 'https://github.com/' + repo + '/releases/download/v2.11.0/'
function asset(filename) {
  return { filename, url: prefix + filename, size_bytes: 123, sha256: 'e'.repeat(64) }
}
const manifest = {
  version: '2.11.0', tag: 'v2.11.0', notes: '更新说明\n\nRelease notes',
  windows: asset('AutoForge-Studio-Setup-2.11.0.exe'),
  android: asset('Runfold-Mobile-2.11.0.apk'),
}
const release = {
  tag_name: manifest.tag,
  body: 'Published notes',
  assets: [manifest.windows, manifest.android].map(a => ({
    name: a.filename, size: a.size_bytes, digest: 'sha256:' + a.sha256, browser_download_url: a.url,
  })),
}

async function query(t, ...responses) {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push(url)
    assert.ok(init.signal instanceof AbortSignal)
    const data = responses.shift()
    if (!data) throw new Error('Offline')
    return { ok: true, json: () => structuredClone(data) }
  })
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this },
    json(data) { this.data = data },
  }
  await handler({ method: 'GET' }, res)
  assert.equal(res.code, 200)
  return { data: res.data, calls }
}

test('serves a valid matched pair with one upstream request', async t => {
  const { data, calls } = await query(t, manifest)
  assert.ok(data.ready)
  assert.equal(calls.length, 1)
  assert.equal(data.source, 'latest.json')
  assert.deepEqual(data.android, manifest.android)
  assert.deepEqual(data.windows, manifest.windows)
})
test('loads release notes for the same tag if checkout used a commit title', async t => {
  const { data, calls } = await query(t, { ...manifest, notes: 'feat: test' }, release)
  assert.ok(calls[1].endsWith('/tags/v2.11.0'))
  assert.equal(data.notes, release.body)
  assert.equal(data.source, 'latest.json')
})
test('keeps downloads when the optional notes request times out', async t => {
  const { data } = await query(t, { ...manifest, notes: 'chore(build): test' })
  assert.ok(data.ready)
  assert.doesNotMatch(data.notes, /chore/)
})
test('uses an edited release body instead of a plain single-line commit subject', async t => {
  const { data } = await query(t, { ...manifest, notes: 'Unify Runfold branding' }, release)
  assert.equal(data.notes, release.body)
  assert.deepEqual(data.windows, manifest.windows)
})
test('keeps original notes if the published text belongs to another tag', async t => {
  const { data } = await query(t, { ...manifest, notes: 'Original' }, { ...release, tag_name: 'v2.10.0' })
  assert.equal(data.notes, 'Original')
})
for (const [key, value] of Object.entries({
  url: 'https://example.org/app.apk', size_bytes: 0, sha256: 'invalid', filename: 'old.apk',
})) {
  test('falls back to GitHub on invalid ' + key, async t => {
    const { data } = await query(t, { ...manifest, android: { ...manifest.android, [key]: value } }, release)
    assert.equal(data.source, 'github_api')
    assert.deepEqual(data.android, manifest.android)
  })
}
test('never mixes versions or exposes an incomplete pair', async t => {
  const { data } = await query(t, { ...manifest, tag: 'v2.10.0' }, { ...release, assets: release.assets.slice(0,1) })
  assert.equal(data.ready, false)
  assert.ok(data.windows.url.endsWith('/releases/latest'))
})
test('falls back to public links on an outage', async t => {
  const { data } = await query(t)
  assert.equal(data.ready, false)
  assert.ok(data.android.url.endsWith('/releases/latest'))
})

test('publishes Runfold installers from the renamed repository', async t => {
  const windows = asset('Runfold-Setup-2.11.0.exe')
  const { data, calls } = await query(t, { ...manifest, windows })
  assert.equal(data.ready, true)
  assert.deepEqual(data.windows, windows)
  assert.equal(calls[0], 'https://github.com/Wiatt1706/runfold/releases/latest/download/latest.json')
})
