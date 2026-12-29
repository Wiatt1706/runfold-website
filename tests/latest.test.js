const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('../api/latest')

const repo = 'Wiatt1706/runfold-releases'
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
  assert.equal(calls[0], 'https://github.com/Wiatt1706/runfold-releases/releases/latest/download/latest.json')
})

const splitDesktopAsset = {
  filename: 'Runfold-Setup-3.8.1.exe',
  url: 'https://github.com/' + repo + '/releases/download/v3.8.1/Runfold-Setup-3.8.1.exe',
  size_bytes: 182240429,
  sha256: 'a'.repeat(64),
}
const splitMobileAsset = {
  filename: 'Runfold-Mobile-3.8.2.apk',
  url: 'https://github.com/' + repo + '/releases/download/mobile-v3.8.2/Runfold-Mobile-3.8.2.apk',
  size_bytes: 27919948,
  sha256: 'b'.repeat(64),
}
const splitManifest = {
  schema: 2,
  version: '3.8.1',
  tag: 'v3.8.1',
  released_at: '2026-12-28T11:57:32Z',
  notes: '桌面更新说明\n\nDesktop notes',
  mandatory: false,
  desktop: {
    version: '3.8.1',
    tag: 'v3.8.1',
    released_at: '2026-12-28T11:45:00Z',
    notes: '桌面更新说明\n\nDesktop notes',
    windows: splitDesktopAsset,
  },
  mobile: {
    version: '3.8.2',
    tag: 'mobile-v3.8.2',
    released_at: '2026-12-28T11:57:32Z',
    notes: '手机更新说明\n\nMobile notes',
    android: splitMobileAsset,
  },
  windows: splitDesktopAsset,
  android: splitMobileAsset,
}

test('serves a schema 2 split-track manifest with one upstream request', async t => {
  const { data, calls } = await query(t, splitManifest)
  assert.equal(data.ready, true)
  assert.equal(data.schema, 2)
  assert.equal(data.source, 'latest.json')
  assert.equal(calls.length, 1)
  assert.equal(data.version, '3.8.1')
  assert.equal(data.tag, 'v3.8.1')
  assert.deepEqual(data.windows, splitDesktopAsset)
  assert.deepEqual(data.android, splitMobileAsset)
  assert.equal(data.desktop.version, '3.8.1')
  assert.equal(data.desktop.tag, 'v3.8.1')
  assert.equal(data.desktop.release_page, 'https://github.com/' + repo + '/releases/tag/v3.8.1')
  assert.deepEqual(data.desktop.windows, splitDesktopAsset)
  assert.equal(data.mobile.version, '3.8.2')
  assert.equal(data.mobile.tag, 'mobile-v3.8.2')
  assert.equal(data.mobile.release_page, 'https://github.com/' + repo + '/releases/tag/mobile-v3.8.2')
  assert.deepEqual(data.mobile.android, splitMobileAsset)
  assert.equal(data.release_page, 'https://github.com/' + repo + '/releases')
})

test('enriches per-tag release notes for split-track commit titles', async t => {
  const input = {
    ...splitManifest,
    desktop: { ...splitManifest.desktop, notes: 'chore(release): v3.8.1' },
    mobile: { ...splitManifest.mobile, notes: 'chore(release): mobile-v3.8.2' },
  }
  const desktopRel = { tag_name: 'v3.8.1', body: 'Desktop release body' }
  const mobileRel = { tag_name: 'mobile-v3.8.2', body: 'Mobile release body' }
  const { data, calls } = await query(t, input, desktopRel, mobileRel)
  assert.equal(data.ready, true)
  assert.equal(data.desktop.notes, 'Desktop release body')
  assert.equal(data.mobile.notes, 'Mobile release body')
  assert.ok(calls.some(u => u.endsWith('/tags/v3.8.1')))
  assert.ok(calls.some(u => u.endsWith('/tags/mobile-v3.8.2')))
})

test('falls back to GitHub releases list to assemble split desktop and mobile tracks', async t => {
  const releases = [
    {
      tag_name: 'mobile-v3.8.2',
      published_at: '2026-12-28T11:57:32Z',
      body: 'Mobile 3.8.2 notes',
      draft: false,
      prerelease: false,
      assets: [{
        name: splitMobileAsset.filename,
        size: splitMobileAsset.size_bytes,
        digest: 'sha256:' + splitMobileAsset.sha256,
        browser_download_url: splitMobileAsset.url,
      }],
    },
    {
      tag_name: 'v3.8.1',
      published_at: '2026-12-28T11:45:00Z',
      body: 'Desktop 3.8.1 notes',
      draft: false,
      prerelease: false,
      assets: [{
        name: splitDesktopAsset.filename,
        size: splitDesktopAsset.size_bytes,
        digest: 'sha256:' + splitDesktopAsset.sha256,
        browser_download_url: splitDesktopAsset.url,
      }],
    },
  ]
  const { data, calls } = await query(t, null, releases)
  assert.equal(data.ready, true)
  assert.equal(data.source, 'github_api')
  assert.ok(calls[1].endsWith('/releases?per_page=20'))
  assert.equal(data.desktop.version, '3.8.1')
  assert.deepEqual(data.desktop.windows, splitDesktopAsset)
  assert.equal(data.mobile.version, '3.8.2')
  assert.deepEqual(data.mobile.android, splitMobileAsset)
})

test('rejects a split manifest when an asset URL mismatches its track tag', async t => {
  const badMobile = {
    ...splitManifest,
    mobile: {
      ...splitManifest.mobile,
      android: {
        ...splitMobileAsset,
        url: 'https://github.com/' + repo + '/releases/download/v3.8.1/Runfold-Mobile-3.8.2.apk',
      },
    },
  }
  const { data } = await query(t, badMobile, [])
  assert.equal(data.ready, false)

  const badDesktop = {
    ...splitManifest,
    desktop: {
      ...splitManifest.desktop,
      windows: {
        ...splitDesktopAsset,
        url: 'https://github.com/' + repo + '/releases/download/mobile-v3.8.2/Runfold-Setup-3.8.1.exe',
      },
    },
  }
  const { data: data2 } = await query(t, badDesktop, [])
  assert.equal(data2.ready, false)
})

test('accepts configured HTTPS CDN origin and custom manifest URL while rejecting untrusted hosts', async t => {
  const prevOrigin = process.env.RELEASE_CDN_ORIGIN
  const prevManifest = process.env.RELEASE_MANIFEST_URL
  process.env.RELEASE_CDN_ORIGIN = 'https://dl.runfold.top'
  process.env.RELEASE_MANIFEST_URL = 'https://dl.runfold.top/latest.json'
  try {
    const cdnDesktop = {
      ...splitDesktopAsset,
      url: 'https://dl.runfold.top/v3.8.1/Runfold-Setup-3.8.1.exe',
    }
    const cdnMobile = {
      ...splitMobileAsset,
      url: 'https://dl.runfold.top/mobile-v3.8.2/Runfold-Mobile-3.8.2.apk',
    }
    const cdnManifest = {
      ...splitManifest,
      desktop: { ...splitManifest.desktop, windows: cdnDesktop },
      mobile: { ...splitManifest.mobile, android: cdnMobile },
      windows: cdnDesktop,
      android: cdnMobile,
    }
    const { data, calls } = await query(t, cdnManifest)
    assert.equal(data.ready, true)
    assert.equal(calls[0], 'https://dl.runfold.top/latest.json')
    assert.equal(data.windows.url, cdnDesktop.url)
    assert.equal(data.android.url, cdnMobile.url)

    const evilManifest = {
      ...cdnManifest,
      desktop: {
        ...cdnManifest.desktop,
        windows: { ...cdnDesktop, url: 'https://evil.example.com/v3.8.1/Runfold-Setup-3.8.1.exe' },
      },
    }
    const { data: bad } = await query(t, evilManifest, null, [])
    assert.equal(bad.ready, false)
  } finally {
    if (prevOrigin === undefined) delete process.env.RELEASE_CDN_ORIGIN
    else process.env.RELEASE_CDN_ORIGIN = prevOrigin
    if (prevManifest === undefined) delete process.env.RELEASE_MANIFEST_URL
    else process.env.RELEASE_MANIFEST_URL = prevManifest
  }
})

test('honors RELEASE_REPO environment override', async t => {
  const prevRepo = process.env.RELEASE_REPO
  process.env.RELEASE_REPO = 'example-org/runfold-dist'
  try {
    const customPrefix = 'https://github.com/example-org/runfold-dist/releases/download/v2.11.0/'
    const customManifest = {
      version: '2.11.0',
      tag: 'v2.11.0',
      notes: 'Custom repo\n\nRelease notes',
      windows: { filename: 'Runfold-Setup-2.11.0.exe', url: customPrefix + 'Runfold-Setup-2.11.0.exe', size_bytes: 123, sha256: 'e'.repeat(64) },
      android: { filename: 'Runfold-Mobile-2.11.0.apk', url: customPrefix + 'Runfold-Mobile-2.11.0.apk', size_bytes: 456, sha256: 'f'.repeat(64) },
    }
    const { data, calls } = await query(t, customManifest)
    assert.equal(data.ready, true)
    assert.equal(calls[0], 'https://github.com/example-org/runfold-dist/releases/latest/download/latest.json')
    assert.equal(data.release_page, 'https://github.com/example-org/runfold-dist/releases/tag/v2.11.0')
  } finally {
    if (prevRepo === undefined) delete process.env.RELEASE_REPO
    else process.env.RELEASE_REPO = prevRepo
  }
})
