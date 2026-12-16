let preference
try { preference = localStorage.getItem('runfold.language') } catch {}
const lang = new URLSearchParams(location.search).get('lang') || preference || navigator.language
const zh = lang.toLowerCase().startsWith('zh')
document.documentElement.lang = zh ? 'zh-CN' : 'en'
if (zh) {
  document.title = 'Runfold · 桌面与网页自动化'
  document.querySelector('meta[name=description]').content = document.querySelector('.intro>p').dataset.zh
  document.querySelectorAll('[data-zh]').forEach(el => { el.textContent = el.dataset.zh })
}
document.querySelector('#language').onclick = () => {
  const url = new URL(location.href)
  const next = zh ? 'en' : 'zh'
  try { localStorage.setItem('runfold.language', next) } catch {}
  url.searchParams.set('lang', next)
  location.replace(url)
}

const menu = document.querySelector('#menu')
const links = document.querySelector('#links')
menu.setAttribute('aria-label', zh ? '导航菜单' : 'Navigation menu')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  links.classList.toggle('open', open)
}
menu.onclick = () => setMenu(!links.classList.contains('open'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
document.querySelector('nav').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false)
})
const companion = document.querySelector('#companion')
companion.src = zh ? './companion-zh.webp' : './companion.webp'
if (zh) {
  companion.alt = 'Runfold 手机总控台'
  document.querySelector('.tabs').setAttribute('aria-label', '产品体验')
}

// Offer the native package first on Android. Both packages remain under Download.
if (/Android/i.test(navigator.userAgent)) {
  const primary = document.querySelector('.intro [data-os]')
  primary.dataset.os = 'android'
  primary.querySelector('span').textContent = zh ? '下载 Android 版' : 'Download for Android'
  primary.querySelector('svg').innerHTML = '<path d="M9 1h2v10l4-4 1.4 1.4-6.4 6.4-6.4-6.4L5 7l4 4zM2 14h2v3h12v-3h2v5H2z"/>'
}

const views = {
  studio: ['Describe a task, start recording, or open a saved workflow.', '描述一项任务、开始录制或打开已有流程。'],
  chat: ['Ask for changes, review the steps and open the draft in the editor.', '用对话调整步骤，确认后进入流程编辑器。'],
  recorder: ['Pause, undo or extract data while recording. Press Esc to finish.', '录制过程中可以暂停、撤销、提取数据。按 Esc 完成。'],
  schedules: ['Check the next run, pause a schedule or start a workflow now.', '查看下次执行时间、暂停计划或立即运行流程。'],
}
const buttons = document.querySelectorAll('.tabs button')
function show(view) {
  const demo = view === 'remote'
  const description = demo ? '' : views[view][zh ? 1 : 0]
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  document.querySelector('.stage').dataset.view = view
  const zoom = document.querySelector('#zoom')
  const remote = document.querySelector('#remote')
  zoom.hidden = demo
  remote.hidden = !demo
  const image = document.querySelector(demo ? '#desktop' : '#preview')
  const asset = demo ? 'studio' : view
  image.src = './' + asset + (zh ? '-zh' : '') + (asset === 'recorder' ? '.png' : '.webp')
  image.alt = description
  if (!demo) zoom.href = image.src
  document.querySelector('#description').textContent = description
}
buttons.forEach(b => b.onclick = () => show(b.dataset.view))
document.querySelector('#try').onclick = () => {
  show('remote')
  document.querySelector('#move').focus({ preventScroll: true })
}
show('remote')

async function syncRelease() {
  const response = await fetch('/api/latest', { signal: AbortSignal.timeout(9500) })
  if (!response.ok) return
  const data = await response.json()
  if (!data.ready || !/^\d+\.\d+\.\d+$/.test(data.version)) return
  const version = 'v' + data.version
  document.querySelectorAll('[data-version]').forEach(el => { el.textContent = version })
  for (const button of document.querySelectorAll('[data-os]')) {
    const os = button.dataset.os
    const asset = data[os]
    const prefix = 'https://github.com/Wiatt1706/runfold/releases/download/' + version + '/'
    const win = asset?.filename === 'AutoForge-Studio-Setup-' + data.version + '.exe' ? 'AutoForge-Studio-Setup-' : 'Runfold-Setup-'
    const name = os === 'android' ? 'Runfold-Mobile-' + data.version + '.apk' : win + data.version + '.exe'
    if (asset?.url !== prefix + name) continue
    button.href = asset.url
    if (button.closest('.packages')) {
      const size = asset.size_bytes ? ' · ' + (asset.size_bytes / 1048576).toFixed(1) + ' MB' : ''
      button.textContent = (zh ? '下载 ' : 'Download ') + (os === 'android' ? 'APK' : 'EXE') + size + ' ↓'
    }
  }
  if (data.notes) {
    const release = document.querySelector('#release')
    const paragraphs = data.notes.trim().split(/\n\s*\n/)
    const local = paragraphs.filter(line => /[\u4e00-\u9fff]/.test(line) === zh)
    release.querySelector('p').textContent = local.length && paragraphs.length > 1 ? local.join('\n\n') : data.notes
    release.hidden = false
  }
}
if (location.protocol === 'https:') syncRelease().catch(() => { /* Static links lead to the latest GitHub release. */ })

// Commercial purchase URLs: paste your Xianyu item links (zh) and Creem/Lemon Squeezy checkout links (en) once published.
const PURCHASE_LINKS = {
  zh: { pro: '', ultra: '' },
  en: { pro: '', ultra: '' },
}
const buyHint = document.querySelector('#buy-hint')
document.querySelectorAll('[data-buy]').forEach(btn => {
  const tier = btn.dataset.buy
  const url = PURCHASE_LINKS[zh ? 'zh' : 'en']?.[tier]
  if (url) {
    btn.href = url
    btn.target = '_blank'
    btn.rel = 'noreferrer'
  } else {
    btn.onclick = (e) => {
      e.preventDefault()
      if (buyHint) {
        buyHint.textContent = zh
          ? '请先在下方下载免费版体验！获取 Pro / Ultra 激活码可前往闲鱼搜索「Runfold 官方加速卡」或联系作者获取，激活后在电脑端「连接手机 → 输入卡密激活」立即生效。'
          : 'Download the free edition below to try Runfold first. Global Pro/Ultra checkout is launching soon — watch GitHub Releases or open an issue to request an early license key.'
        buyHint.scrollIntoView({ block: 'center' })
      }
    }
  }
})
