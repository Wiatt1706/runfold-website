module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS')
    return res.status(405).end()
  }

  const repo = 'Wiatt1706/runfold'
  const cleanNotes = raw => {
    const t = String(raw || '').trim()
    // Never expose raw conventional git commit subjects like "fix(ci): ..." on public product surfaces
    if (!t || /^(fix|feat|chore|refactor|docs|ci|build|style|test)(\([^)]+\))?:/i.test(t)) {
      return ''
    }
    return t
  }

  const fallback = {
    version: '',
    tag: '',
    released_at: '',
    notes: '',
    mandatory: false,
    release_page: `https://github.com/${repo}/releases`,
    ready: false,
    windows: {
      filename: '',
      url: `https://github.com/${repo}/releases/latest`,
      sha256: '',
      size_bytes: 0,
    },
    android: {
      filename: '',
      url: `https://github.com/${repo}/releases/latest`,
      sha256: '',
      size_bytes: 0,
    },
  }

  // Publish a matched pair only. Desktop and mobile updaters also read this endpoint.
  const downloads = 'https://github.com/' + repo + '/releases'
  function valid(data) {
    if (!data || !/^\d+\.\d+\.\d+$/.test(data.version) || data.tag !== 'v' + data.version) return false
    const check = (asset, name) => asset?.filename === name &&
      asset.url === downloads + '/download/' + data.tag + '/' + name &&
      Number.isSafeInteger(asset.size_bytes) && asset.size_bytes > 0 &&
      typeof asset.sha256 === 'string' && /^[0-9a-f]{64}$/i.test(asset.sha256)
    return (check(data.windows, 'Runfold-Setup-' + data.version + '.exe') ||
      check(data.windows, 'AutoForge-Studio-Setup-' + data.version + '.exe')) &&
      check(data.android, 'Runfold-Mobile-' + data.version + '.apk')
  }
  function publish(data, source) {
    res.setHeader('Cache-Control', 'public, s-maxage=90, stale-while-revalidate=300')
    return res.status(200).json({
      version: data.version,
      tag: data.tag,
      released_at: data.released_at || '',
      notes: cleanNotes(data.notes) || `Runfold v${data.version} 已发布。\n\nRunfold v${data.version} is available.`,
      mandatory: data.mandatory === true,
      release_page: downloads + '/tag/' + data.tag,
      windows: data.windows,
      android: data.android,
      ready: true,
      source,
    })
  }
  async function read(url, timeout = 4000) {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(timeout),
      headers: { 'User-Agent': 'Runfold-Website', Accept: 'application/json' },
    })
    if (response.ok) return response.json()
  }

  try {
    const manifest = await read(downloads + '/latest/download/latest.json')
    if (valid(manifest)) {
      // A checkout may flatten an annotated tag to a single commit subject.
      // Use the edited release text for that exact tag without mixing asset versions.
      if (!cleanNotes(manifest.notes).includes('\n')) {
        try {
          const rel = await read('https://api.github.com/repos/' + repo + '/releases/tags/' + manifest.tag, 1700)
          if (rel?.tag_name === manifest.tag && cleanNotes(rel.body)) manifest.notes = rel.body
        } catch {
          // Release notes are optional. Keep the verified download pair available.
        }
      }
      return publish(manifest, 'latest.json')
    }
  } catch {
    // Reconstruct a complete manifest from the release if the CDN is unavailable.
  }

  try {
    const rel = await read('https://api.github.com/repos/' + repo + '/releases/latest')
    if (rel && !rel.draft && !rel.prerelease && Array.isArray(rel.assets)) {
      const version = String(rel.tag_name || '').replace(/^v/, '')
      const asset = name => {
        const item = rel.assets.find(a => a.name === name)
        if (!item) return null
        return {
          filename: name,
          url: item.browser_download_url,
          sha256: (item.digest || '').replace(/^sha256:/, ''),
          size_bytes: item.size,
        }
      }
      const data = {
        version,
        tag: rel.tag_name,
        released_at: rel.published_at,
        notes: rel.body,
        windows: asset('Runfold-Setup-' + version + '.exe') || asset('AutoForge-Studio-Setup-' + version + '.exe'),
        android: asset('Runfold-Mobile-' + version + '.apk'),
      }
      if (valid(data)) return publish(data, 'github_api')
    }
  } catch {
    // Keep working links to Releases while both upstreams are unavailable.
  }

  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
  return res.status(200).json(fallback)
}
