let preference
try { preference = localStorage.getItem('runfold.language') } catch {}
const lang = new URLSearchParams(location.search).get('lang') || preference || navigator.language
const zh = lang.toLowerCase().startsWith('zh')
document.documentElement.lang = zh ? 'zh-CN' : 'en'
if (zh) {
  for (const link of document.querySelectorAll('a[href^="./legal-en.html#"]')) {
    link.setAttribute('href', './legal.html' + link.hash)
  }
  document.title = 'Runfold · 桌面与网页自动化'
  const description = document.querySelector('meta[name=description]')
  description.content = description.dataset.zh
  document.querySelector('.social').setAttribute('aria-label', '在 X 上联系 BoBoGe')
  document.querySelectorAll('body [data-zh]').forEach(el => { el.textContent = el.dataset.zh })
}
document.querySelector('#language').onclick = () => {
  const url = new URL(location.href)
  const next = zh ? 'en' : 'zh'
  try { localStorage.setItem('runfold.language', next) } catch {}
  url.searchParams.set('lang', next)
  location.replace(url)
}

const models = document.querySelector('#models')
document.querySelector('a[href="#models"]').onclick = () => { models.open = true }
if (location.hash === '#models') models.open = true

const menu = document.querySelector('#menu')
const links = document.querySelector('#links')
menu.setAttribute('aria-label', zh ? '导航菜单' : 'Navigation menu')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  links.classList.toggle('open', open)
}
menu.onclick = event => {
  const open = !links.classList.contains('open')
  setMenu(open)
  if (open && !event.detail) links.querySelector('a').focus()
}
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

const compact = matchMedia('(max-width: 740px)')
const navMenu = matchMedia('(max-width: 1000px)')
const utilities = document.querySelector('#utilities')
const navAction = document.querySelector('.tools .btn')
function placeUtilities() {
  setMenu(false)
  if (navMenu.matches) links.append(utilities)
  else navAction.before(utilities)
}
placeUtilities()
navMenu.addEventListener('change', placeUtilities)

const connect = document.querySelector('#connect')
// Use the same plan rows on desktop and mobile. Only desktop switches periods.
const prices = document.querySelector('.quick-plans')
const planDetails = document.querySelector('#plan-details')
const compare = document.querySelector('#compare')
const period = document.querySelector('#period')
const chapterDetails = document.querySelector('#chapter-details')
function selectOption(group, selected) {
  group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === selected)))
}
period.querySelectorAll('button').forEach((button, index) => {
  button.onclick = () => {
    selectOption(period, button)
    prices.classList.toggle('annual', index === 1)
  }
})
prices.querySelectorAll('.yearly td:not(:nth-child(2))').forEach(td => {
  const total = Number(td.querySelector('strong').textContent.slice(1))
  const monthly = Number((total / 12).toFixed(2))
  td.querySelector('small').append(zh ? ' · 折合 ¥' + monthly + '/月' : ' · $' + monthly + '/mo')
})
if (zh) period.setAttribute('aria-label', '付费周期')
compare.onclick = () => { planDetails.open = !planDetails.open }
planDetails.ontoggle = () => {
  compare.setAttribute('aria-expanded', String(planDetails.open))
  compare.textContent = planDetails.open ? (zh ? '收起各版权益 −' : 'Hide features −')
    : (zh ? '展开各版权益 ＋' : 'Compare features ＋')
}

const navItems = [...links.querySelectorAll('a[href^="#"]')].map(link => ({
  link, section: document.querySelector(link.hash),
}))
navItems.splice(-1, 0, { link: navAction, section: document.querySelector('#download') })
navItems.reverse()
let currentSection
function highlightSection() {
  const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight
  const active = atEnd ? navItems[0] : navItems.find(item => item.section.getBoundingClientRect().top <= 105)
  if (active === currentSection) return
  currentSection?.link.removeAttribute('aria-current')
  active?.link.setAttribute('aria-current', 'location')
  currentSection = active
}
window.addEventListener('scroll', highlightSection, {passive:true})
window.addEventListener('resize', highlightSection)
window.addEventListener('load', highlightSection)
function revealSection() {
  // Preserve links to the former support section.
  if (location.hash === '#custom') document.querySelector('#training').scrollIntoView()
  if (location.hash === '#connect') connect.open = true
  if (location.hash === '#pools') chapterDetails.open = true
}
revealSection()
window.addEventListener('hashchange', revealSection)

const primary = document.querySelector('.intro [data-os]')
const tryDemo = document.querySelector('#try')
const mobileAction = document.querySelector('.mobile-copy .btn')
const android = /Android/i.test(navigator.userAgent)
const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
  (/Mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const otherPlatform = /Mac|Linux|CrOS/i.test(navigator.userAgent)
const downloads = document.querySelector('.packages')
const windowsLink = 'https://runfold.top/?lang=' + (zh ? 'zh' : 'en') + '#download'
async function copyWindows(event) {
  event.preventDefault()
  const anchor = event.currentTarget
  const feedback = document.querySelector('#copy-feedback')
  const holder = anchor === primary ? document.querySelector('.actions') : anchor
  holder.after(feedback)
  feedback.hidden = false
  try {
    await navigator.clipboard.writeText(windowsLink)
    feedback.textContent = zh ? '已复制下载页链接，请在 Windows 电脑上打开。' : 'Link copied. Open it on your Windows PC.'
  } catch {
    const input = document.createElement('input')
    input.readOnly = true
    input.value = windowsLink
    feedback.textContent = zh ? '请手动复制下载页链接' : 'Copy this download link'
    feedback.append(input)
    input.focus()
    input.select()
  }
}
document.querySelector('#copy-link').onclick = copyWindows
if (android) {
  primary.dataset.os = 'android'
  primary.querySelector('span').textContent = zh ? '下载 Android 版' : 'Get Android app'
  primary.querySelector('svg').innerHTML = '<path d="M9 1h2v10l4-4 1.4 1.4-6.4 6.4-6.4-6.4L5 7l4 4zM2 14h2v3h12v-3h2v5H2z"/>'
  downloads.prepend(downloads.querySelector('[data-os="android"]').closest('article'))
  mobileAction.dataset.os = 'android'
  mobileAction.href = primary.href
  mobileAction.querySelector('span').textContent = zh ? '下载 Android 版' : 'Get Android app'
} else if (ios || otherPlatform) {
  primary.before(tryDemo)
  tryDemo.classList.remove('light')
  primary.classList.add('light')
  primary.removeAttribute('data-os')
  primary.href = '#download'
  primary.querySelector('svg').remove()
  primary.querySelector('span').textContent = zh ? '查看支持平台' : 'Platforms'
  navAction.querySelector('span').textContent = zh ? '支持平台' : 'Platforms'
  if (ios) {
    primary.href = windowsLink
    primary.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 8V3H3V15H8"/></svg><span></span>'
    primary.querySelector('span').textContent = zh ? '复制电脑版链接' : 'Copy PC link'
    primary.onclick = copyWindows
    for (const a of [navAction, mobileAction]) {
      a.href = '#connect'
      a.querySelector('span').textContent = zh ? '连接指南' : 'Connect'
      a.onclick = () => { connect.open = true }
    }
    connect.open = true
  }
}

const views = {
  studio: ['Describe a task, start recording, or open a saved workflow.', '描述一项任务、开始录制，或打开已有流程。'],
  chat: ['Review the steps generated by AI, then refine them in the editor.', '先确认 AI 生成的步骤，再到流程工坊调整细节。'],
  recorder: ['Record an order export, then press Esc to finish. You can pause or undo steps as you go.', '试着录一次订单导出。中途可以暂停或撤销，按 Esc 完成录制。'],
  pool: ['A ¥20 coupon explains the shortfall. Approval saves the reason and resumes the workflow.', '第二笔少收 20 元。手机确认优惠券抵扣后，流程自动写回结果，继续核对下一笔。'],
  schedules: ['Check the next run, pause a schedule or run a workflow now.', '查看下次执行时间、暂停计划，或立即运行流程。'],
}
const buttons = [...document.querySelectorAll('.tabs button')]
const stage = document.querySelector('.stage')
const zoom = document.querySelector('#zoom')
const preview = document.querySelector('#preview')
function screenshot(asset) {
  return './' + asset + (zh ? '-zh' : '') + (asset === 'recorder' ? '.png' : '.webp')
}
const examples = document.querySelector('#examples')
const original = document.querySelector('#original')
const titles = {
  studio: ['Workspace', '我的工作台'],
  chat: ['Extract an order total', '提取订单总额'],
  recorder: ['Export orders', '录制订单导出'],
  pool: ['Store orders', '门店订单对账'],
  schedules: ['Next runs · Example', '下次执行 · 示例']
}
function loadPreview(img, src) {
  if (img.getAttribute('src') === src) return
  img.classList.add('loading')
  img.onload = img.onerror = () => img.classList.remove('loading')
  img.src = src
}
const phase = document.querySelector('#phase')
const poolRows = [...document.querySelectorAll('[data-example=pool] tbody tr')]
const results = poolRows.map(row => row.lastElementChild.textContent)
const approvalPlay = document.querySelector('#approval-play')
const description = document.querySelector('#description')
const desktopTitles = {
  studio: ['Describe a task in one sentence', '用一句话描述今天的任务'],
  chat: ['Build a daily report in four steps', '把订单汇总拆成四个步骤'],
  recorder: ['Record an order export', '录制一次订单导出'],
  pool: ['Store reconciliation · Sample data', '门店对账 · 示例数据'],
  schedules: ['Run the report every day at 9 AM', '每天 9 点，自动汇总订单'],
  remote: ['Take control from your phone', '用手机接管电脑'],
}
if (zh) phase.setAttribute('aria-label', '订单处理阶段')
function showOrders(reconciled) {
  selectOption(phase, phase.querySelector(reconciled ? 'button:last-child' : 'button:first-child'))
  poolRows.forEach((row, index) => {
    row.lastElementChild.textContent = reconciled ? results[index] : (zh ? '待核对' : 'Pending')
  })
  original.href = './' + (reconciled ? 'results' : 'orders') + (zh ? '-zh' : '') + '.jpg'
  description.textContent = reconciled ? views.pool[zh ? 1 : 0] : zh
    ? '导入三笔订单，逐行核对应收与实收。金额不符时，请人在手机上确认。'
    : 'Check each payment against the amount due. Send exceptions to your phone.'
}
phase.querySelectorAll('button').forEach((button, index) => {
  button.onclick = () => showOrders(index === 1)
})
function show(view) {
  const demo = view === 'remote'
  const pool = view === 'pool'
  const mini = compact.matches && !demo
  const caption = demo ? '' : views[view][zh ? 1 : 0]
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  stage.dataset.view = view
  zoom.hidden = demo || pool || mini
  examples.hidden = !(mini || pool)
  examples.querySelectorAll('[data-example]').forEach(el => { el.hidden = el.dataset.example !== view })
  const names = mini ? titles : desktopTitles
  document.querySelector('#example-title').textContent = names[view][zh ? 1 : 0]
  document.querySelector('.example-head').hidden = demo && compact.matches
  original.hidden = demo
  document.querySelector('#remote').hidden = !demo
  approvalPlay.hidden = !pool || mini
  document.querySelector('#sample-play').hidden = !pool || !mini
  document.querySelector('.caption a[href="#mobile"]').hidden = !demo
  description.textContent = caption
  if (demo) {
    document.querySelector('#desktop').src = screenshot('studio')
  } else if (pool) {
    showOrders(true)
  } else {
    original.href = screenshot(view)
    if (mini) return
    zoom.href = original.href
    loadPreview(preview, screenshot(view))
    preview.alt = caption
    zoom.setAttribute('aria-label', (zh ? '放大查看，' : 'Enlarge image. ') + caption)
  }
}
compact.addEventListener('change', () => show(stage.dataset.view))
buttons.forEach((button, index) => {
  button.onclick = () => show(button.dataset.view)
  button.onkeydown = event => {
    const columns = getComputedStyle(button.parentElement).gridTemplateColumns.split(' ').length
    const offset = {ArrowRight:1, ArrowLeft:-1, ArrowDown:columns, ArrowUp:-columns}[event.key]
    if (!offset) return
    event.preventDefault()
    const nextButton = buttons[(index + offset + buttons.length) % buttons.length]
    nextButton.focus()
    nextButton.click()
  }
})
show('pool')

// Keep the visitor's place when inspecting a high-resolution screenshot.
const viewer = document.querySelector('#viewer')
const scrollBox = viewer.querySelector('.image-scroll')
const magnify = viewer.querySelector('#magnify')
function setZoom(large) {
  scrollBox.classList.toggle('large', large)
  magnify.setAttribute('aria-pressed', String(large))
  magnify.textContent = large ? (zh ? '适应窗口' : 'Fit') : (zh ? '放大' : 'Zoom')
}
document.querySelectorAll('#zoom, #original').forEach(link => {
  link.onclick = event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const img = link.querySelector('img')
    const full = scrollBox.querySelector('img')
    full.alt = img ? img.alt : document.querySelector('#description').textContent
    viewer.querySelector('#image-title').textContent = document.querySelector('#example-title').textContent
    const enlarged = compact.matches
    loadPreview(full, link.href)
    viewer.showModal()
    positionImage(enlarged)
    if (!full.complete) {
      full.addEventListener('load', () => {
        if (viewer.open && full.src === link.href) positionImage(scrollBox.classList.contains('large'))
      }, { once: true })
    }
  }
})
magnify.onclick = () => positionImage(!scrollBox.classList.contains('large'))
function positionImage(large) {
  setZoom(large)
  const center = (scrollBox.scrollWidth - scrollBox.clientWidth) / 2
  // In pool screenshots, start at the amount and result columns.
  const left = stage.dataset.view === 'pool' ? scrollBox.scrollWidth * 0.59 : center
  scrollBox.scrollTo(large ? left : 0, 0)
}
scrollBox.onclick = () => magnify.click()
viewer.querySelector('#dismiss').onclick = () => viewer.close()

// Fetch the localized recording only when the visitor starts playback.
const film = document.querySelector('#film')
const video = film.querySelector('video')
const recording = zh ? './reconcile-zh' : './reconcile-en'
document.querySelector('.film-cover img').src = recording + '.webp'
document.querySelectorAll('[data-film]').forEach(link => {
  const start = Number(link.dataset.film)
  link.href = recording + '.mp4' + (start ? '#t=' + start : '')
  link.onclick = event => {
    if (!film.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const vertical = matchMedia('(max-width: 740px) and (orientation: portrait)').matches
    const src = (vertical ? recording.replace('reconcile-', 'portrait-') : recording) + '.mp4'
    film.classList.toggle('portrait', vertical)
    if (video.getAttribute('src') !== src || video.error) video.src = src
    film.showModal()
    video.currentTime = start
    video.play().catch(() => { /* Native controls allow manual playback. */ })
  }
})
film.querySelector('button').onclick = () => film.close()
film.onclose = () => video.pause()

// The walkthrough uses the same localized screenshots as the gallery.
const tour = document.querySelector('#tour')
const steps = [
  {
    view: 'studio',
    title: zh ? '描述任务' : 'Describe the task',
    caption: zh ? '在工作台输入「打开订单页，提取今天的订单总额并记录到日志」。'
      : 'Ask Runfold to open the orders page and log today’s order total.',
  },
  {
    view: 'chat',
    title: zh ? '确认 AI 生成的步骤' : 'Review the workflow',
    caption: zh ? '检查订单页地址和要读取的字段，确认无误后保存到流程编辑器。'
      : 'Check the page address and the field to read, then save the steps in the editor.',
  },
  {
    view: 'schedules',
    title: zh ? '设置定时任务' : 'Schedule the report',
    caption: zh ? '把订单汇总设为每天 9 点运行。遇到登录提示，还可以从手机接管电脑。'
      : 'Choose a daily run at 9 AM. If sign-in needs your attention, take over from your phone.',
  },
]
let currentStep = 0
let timer
const play = tour.querySelector('#play')
const next = tour.querySelector('#next')
const previous = tour.querySelector('#previous')
function displayStep(index, playing) {
  clearTimeout(timer)
  currentStep = index
  const step = steps[index]
  const last = index === steps.length - 1
  const image = tour.querySelector('.tour-screen img')
  image.parentElement.dataset.view = step.view
  image.src = screenshot(step.view)
  image.alt = views[step.view][zh ? 1 : 0]
  tour.querySelector('#step').textContent = (index + 1) + ' / ' + steps.length + '　' + step.title
  tour.querySelector('#instruction').textContent = step.caption
  previous.disabled = index === 0
  next.textContent = last ? (zh ? '体验远程桌面 →' : 'Try remote →') : (zh ? '下一步 →' : 'Next →')
  play.textContent = last ? (zh ? '重播' : 'Replay') : playing ? (zh ? '暂停' : 'Pause') : (zh ? '播放' : 'Play')
  timer = playing && !last ? setTimeout(() => displayStep(index + 1, true), 6000) : null
}
document.querySelector('#guide').onclick = event => {
  if (!tour.showModal) return
  event.preventDefault()
  displayStep(0, !matchMedia('(prefers-reduced-motion: reduce)').matches)
  tour.showModal()
  tour.scrollTop = 0
}
play.onclick = () => displayStep(currentStep === steps.length - 1 ? 0 : currentStep, !timer)
previous.onclick = () => displayStep(currentStep - 1, false)
next.onclick = () => {
  if (currentStep < steps.length - 1) return displayStep(currentStep + 1, false)
  tour.close()
  show('remote')
  document.querySelector('#studio').scrollIntoView()
  document.querySelector('#move').focus({ preventScroll: true })
}
tour.querySelector('#close').onclick = () => tour.close()
tour.onclose = () => clearTimeout(timer)

async function syncRelease() {
  const response = await fetch('/api/latest', { signal: AbortSignal.timeout(9500) })
  if (!response.ok) return
  const data = await response.json()
  if (!data.ready) return
  const repoBase = 'https://github.com/Wiatt1706/runfold-releases'
  const dlBase = repoBase + '/releases/download/'
  const isTrustedDownloadUrl = (url, tag, filename) => {
    if (url === dlBase + tag + '/' + filename) return true
    try {
      const parsed = new URL(url)
      return parsed.protocol === 'https:' &&
        (parsed.hostname === 'runfold.top' || parsed.hostname.endsWith('.runfold.top')) &&
        parsed.pathname.endsWith('/' + tag + '/' + filename)
    } catch {
      return false
    }
  }
  const semver = /^\d+\.\d+\.\d+$/
  const desktop = data.desktop?.version
    ? data.desktop
    : { version: data.version, tag: data.tag || ('v' + data.version), windows: data.windows, notes: data.notes, released_at: data.released_at }
  const mobile = data.mobile?.version
    ? data.mobile
    : { version: data.version, tag: data.tag || ('v' + data.version), android: data.android, notes: data.notes, released_at: data.released_at }

  const desktopTagOk = semver.test(desktop.version) && ['v' + desktop.version, 'desktop-v' + desktop.version].includes(desktop.tag)
  const desktopAsset = desktop.windows
  const desktopName = desktopAsset?.filename === 'AutoForge-Studio-Setup-' + desktop.version + '.exe'
    ? 'AutoForge-Studio-Setup-' + desktop.version + '.exe'
    : 'Runfold-Setup-' + desktop.version + '.exe'
  const desktopValid = desktopTagOk && isTrustedDownloadUrl(desktopAsset?.url, desktop.tag, desktopName)

  const mobileTagOk = semver.test(mobile.version) && ['v' + mobile.version, 'mobile-v' + mobile.version].includes(mobile.tag)
  const mobileAsset = mobile.android
  const mobileName = 'Runfold-Mobile-' + mobile.version + '.apk'
  const mobileValid = mobileTagOk && isTrustedDownloadUrl(mobileAsset?.url, mobile.tag, mobileName)

  if (!desktopValid && !mobileValid) return

  const split = desktopValid && mobileValid && desktop.version !== mobile.version
  const sourceTag = (android && mobileValid) ? mobile.tag : (desktopValid ? desktop.tag : mobile.tag)
  const activeVersion = (android && mobileValid) ? 'v' + mobile.version : (desktopValid ? 'v' + desktop.version : 'v' + mobile.version)
  const releaseHistory = document.querySelector('#release-history')
  if (releaseHistory) releaseHistory.href = repoBase + '/releases/tag/' + sourceTag
  document.querySelectorAll('[data-version]').forEach(el => { el.textContent = activeVersion })

  for (const button of document.querySelectorAll('[data-os]')) {
    const os = button.dataset.os
    const ok = os === 'android' ? mobileValid : desktopValid
    if (!ok) continue
    const asset = os === 'android' ? mobileAsset : desktopAsset
    const ver = os === 'android' ? mobile.version : desktop.version
    button.href = asset.url
    if (button.closest('.packages')) {
      const size = asset.size_bytes ? ' · ' + (asset.size_bytes / 1048576).toFixed(1) + ' MB' : ''
      const label = os === 'android' ? (zh ? '下载 APK' : 'Download APK') : (zh ? '下载 EXE' : 'Download EXE')
      button.textContent = label + (split ? ' · v' + ver : '') + size + ' ↓'
    }
  }

  const pickLang = raw => {
    const text = String(raw || '').trim()
    if (!text) return ''
    const paragraphs = text.split(/\n\s*\n/)
    const local = paragraphs.filter(line => /[\u4e00-\u9fff]/.test(line) === zh)
    return local.length && paragraphs.length > 1 ? local.join('\n\n') : text
  }
  const release = document.querySelector('#release')
  if (!split) {
    const text = pickLang(desktop.notes || mobile.notes || data.notes)
    if (text) {
      release.querySelector('p').textContent = text
      release.hidden = false
    }
  } else {
    const blocks = []
    const desktopBlock = desktop.notes ? `Windows v${desktop.version}\n${pickLang(desktop.notes)}` : ''
    const mobileBlock = mobile.notes ? `Android v${mobile.version}\n${pickLang(mobile.notes)}` : ''
    const mobileFirst = android || String(mobile.released_at || '') > String(desktop.released_at || '')
    for (const block of mobileFirst ? [mobileBlock, desktopBlock] : [desktopBlock, mobileBlock]) {
      if (block) blocks.push(block)
    }
    if (blocks.length) {
      release.querySelector('p').textContent = blocks.join('\n\n')
      release.hidden = false
    }
  }
}
if (location.protocol === 'https:') syncRelease().catch(() => { /* Static links lead to the latest GitHub release. */ })
