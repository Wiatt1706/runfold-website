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

  const repo = (process.env.RELEASE_REPO || 'Wiatt1706/runfold-releases').trim()
  const rawCdnOrigin = (process.env.RELEASE_CDN_ORIGIN || '').trim().replace(/\/+$/, '')
  const cdnOrigin = rawCdnOrigin.startsWith('https://') ? rawCdnOrigin : ''
  const rawManifestUrl = (process.env.RELEASE_MANIFEST_URL || '').trim()
  const customManifestUrl = rawManifestUrl.startsWith('https://') ? rawManifestUrl : ''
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

  // Support both split-track (schema 2) and legacy matched-pair manifests.
  const downloads = 'https://github.com/' + repo + '/releases'
  const SEMVER = /^\d+\.\d+\.\d+$/
  const SHA256 = /^[0-9a-f]{64}$/i
  function validAsset(asset, tag, allowedFilenames) {
    if (!(
      asset && typeof asset === 'object' &&
      allowedFilenames.includes(asset.filename) &&
      Number.isSafeInteger(asset.size_bytes) && asset.size_bytes > 0 &&
      typeof asset.sha256 === 'string' && SHA256.test(asset.sha256)
    )) return false
    const expectedUrls = [downloads + '/download/' + tag + '/' + asset.filename]
    if (cdnOrigin) {
      expectedUrls.push(
        cdnOrigin + '/' + tag + '/' + asset.filename,
        cdnOrigin + '/download/' + tag + '/' + asset.filename,
      )
    }
    return expectedUrls.includes(asset.url)
  }
  function validDesktopTrack(track) {
    return Boolean(
      track && typeof track === 'object' &&
      SEMVER.test(track.version) &&
      ['v' + track.version, 'desktop-v' + track.version].includes(track.tag) &&
      validAsset(track.windows, track.tag, [
        'Runfold-Setup-' + track.version + '.exe',
        'AutoForge-Studio-Setup-' + track.version + '.exe',
      ])
    )
  }
  function validMobileTrack(track) {
    return Boolean(
      track && typeof track === 'object' &&
      SEMVER.test(track.version) &&
      ['v' + track.version, 'mobile-v' + track.version].includes(track.tag) &&
      validAsset(track.android, track.tag, [
        'Runfold-Mobile-' + track.version + '.apk',
      ])
    )
  }
  function parseManifest(data) {
    if (!data || typeof data !== 'object') return null
    if (data.desktop || data.mobile) {
      if (!validDesktopTrack(data.desktop) || !validMobileTrack(data.mobile)) return null
      return {
        desktop: { ...data.desktop },
        mobile: { ...data.mobile },
        mandatory: data.mandatory === true,
      }
    }
    if (!SEMVER.test(data.version) || data.tag !== 'v' + data.version) return null
    const desktop = {
      version: data.version,
      tag: data.tag,
      released_at: data.released_at || '',
      notes: data.notes || '',
      windows: data.windows,
    }
    const mobile = {
      version: data.version,
      tag: data.tag,
      released_at: data.released_at || '',
      notes: data.notes || '',
      android: data.android,
    }
    if (!validDesktopTrack(desktop) || !validMobileTrack(mobile)) return null
    return { desktop, mobile, mandatory: data.mandatory === true }
  }
  function publish({ desktop, mobile, mandatory }, source) {
    const unified = desktop.tag === mobile.tag && desktop.version === mobile.version
    const desktopNotes = cleanNotes(desktop.notes) || `Runfold v${desktop.version} 已发布。\n\nRunfold v${desktop.version} is available.`
    const mobileNotes = unified
      ? desktopNotes
      : (cleanNotes(mobile.notes) || `Runfold Android v${mobile.version} 已发布。\n\nRunfold Android v${mobile.version} is available.`)
    const desktopAt = String(desktop.released_at || '')
    const mobileAt = String(mobile.released_at || '')
    const releasedAt = desktopAt && mobileAt ? (mobileAt > desktopAt ? mobileAt : desktopAt) : (desktopAt || mobileAt)
    res.setHeader('Cache-Control', 'public, s-maxage=90, stale-while-revalidate=300')
    return res.status(200).json({
      schema: 2,
      version: desktop.version,
      tag: desktop.tag,
      released_at: releasedAt,
      notes: desktopNotes,
      mandatory: mandatory === true,
      release_page: unified ? downloads + '/tag/' + desktop.tag : downloads,
      desktop: {
        version: desktop.version,
        tag: desktop.tag,
        released_at: desktopAt,
        notes: desktopNotes,
        release_page: downloads + '/tag/' + desktop.tag,
        windows: desktop.windows,
      },
      mobile: {
        version: mobile.version,
        tag: mobile.tag,
        released_at: mobileAt,
        notes: mobileNotes,
        release_page: downloads + '/tag/' + mobile.tag,
        android: mobile.android,
      },
      windows: desktop.windows,
      android: mobile.android,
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
  async function enrichNotes(track) {
    // A checkout may flatten an annotated tag to a single commit subject.
    // Use the edited release text for that exact tag without mixing asset versions.
    if (cleanNotes(track.notes).includes('\n')) return
    try {
      const rel = await read('https://api.github.com/repos/' + repo + '/releases/tags/' + track.tag, 1700)
      if (rel?.tag_name === track.tag && cleanNotes(rel.body)) track.notes = rel.body
    } catch {
      // Release notes are optional. Keep the verified download pair available.
    }
  }

  const manifestUrls = [...new Set([customManifestUrl, downloads + '/latest/download/latest.json'].filter(Boolean))]
  for (const manifestUrl of manifestUrls) {
    try {
      const manifest = await read(manifestUrl)
      const parsed = parseManifest(manifest)
      if (parsed) {
        if (parsed.desktop.tag === parsed.mobile.tag) {
          await enrichNotes(parsed.desktop)
          parsed.mobile.notes = parsed.desktop.notes
        } else {
          await Promise.all([enrichNotes(parsed.desktop), enrichNotes(parsed.mobile)])
        }
        return publish(parsed, 'latest.json')
      }
    } catch {
      // Try next manifest URL or fall back to the release list.
    }
  }

  try {
    const raw = await read('https://api.github.com/repos/' + repo + '/releases?per_page=20')
    const list = Array.isArray(raw) ? raw : (raw ? [raw] : [])
    const assetFromRelease = (rel, name) => {
      const item = rel.assets.find(a => a.name === name)
      if (!item) return null
      return {
        filename: name,
        url: item.browser_download_url,
        sha256: (item.digest || '').replace(/^sha256:/, ''),
        size_bytes: item.size,
      }
    }
    let desktop = null
    let mobile = null
    for (const rel of list) {
      if (!rel || rel.draft || rel.prerelease || !Array.isArray(rel.assets)) continue
      const tag = String(rel.tag_name || '')
      if (!desktop) {
        const m = tag.match(/^(?:desktop-)?v(\d+\.\d+\.\d+)$/)
        if (m) {
          const version = m[1]
          const candidate = {
            version,
            tag,
            released_at: rel.published_at || '',
            notes: rel.body || '',
            windows: assetFromRelease(rel, 'Runfold-Setup-' + version + '.exe') ||
              assetFromRelease(rel, 'AutoForge-Studio-Setup-' + version + '.exe'),
          }
          if (validDesktopTrack(candidate)) desktop = candidate
        }
      }
      if (!mobile) {
        const m = tag.match(/^(?:mobile-)?v(\d+\.\d+\.\d+)$/)
        if (m) {
          const version = m[1]
          const candidate = {
            version,
            tag,
            released_at: rel.published_at || '',
            notes: rel.body || '',
            android: assetFromRelease(rel, 'Runfold-Mobile-' + version + '.apk'),
          }
          if (validMobileTrack(candidate)) mobile = candidate
        }
      }
      if (desktop && mobile) break
    }
    if (desktop && mobile) {
      return publish({ desktop, mobile, mandatory: false }, 'github_api')
    }
  } catch {
    // Keep working links to Releases while both upstreams are unavailable.
  }

  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
  return res.status(200).json(fallback)
}
