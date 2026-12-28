let preference
try { preference = localStorage.getItem('runfold.language') } catch {}
const lang = new URLSearchParams(location.search).get('lang') || preference || navigator.language
const zh = lang.toLowerCase().startsWith('zh')
document.documentElement.lang = zh ? 'zh-CN' : 'en'
if (zh) {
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
const plans = document.querySelector('.plans')
const planNote = document.querySelector('.plan-note')
const planDetails = document.querySelector('#plan-details')
const chapters = document.querySelector('#pools')
const chapterDetails = document.querySelector('#chapter-details')
function arrangeSections() {
  if (compact.matches) {
    planDetails.append(plans, planNote)
    chapterDetails.append(chapters)
  } else {
    document.querySelector('#custom').before(plans, planNote)
    chapterDetails.before(chapters)
  }
}
arrangeSections()
compact.addEventListener('change', arrangeSections)
function revealSection() {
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
  pool: ['A ¥20 coupon explains the shortfall on RF-102. After mobile approval, the workflow checks the next order.', '第二笔少收 20 元。手机确认优惠券抵扣后，流程自动写回结果，继续核对下一笔。'],
  schedules: ['Check the next run, pause a schedule or run a workflow now.', '查看下次执行时间、暂停计划，或立即运行流程。'],
}
const buttons = [...document.querySelectorAll('.tabs button')]
const stage = document.querySelector('.stage')
const zoom = document.querySelector('#zoom')
const comparison = document.querySelector('#comparison')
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
function show(view) {
  const demo = view === 'remote'
  const pool = view === 'pool'
  const mini = compact.matches && !demo
  const description = demo ? '' : views[view][zh ? 1 : 0]
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  stage.dataset.view = view
  zoom.hidden = demo || pool || mini
  comparison.hidden = !pool || mini
  examples.hidden = !mini
  document.querySelector('#remote').hidden = !demo
  document.querySelector('.caption a[href="#pools"]').hidden = !pool || mini
  document.querySelector('#sample-play').hidden = !pool || !mini
  document.querySelector('.caption a[href="#mobile"]').hidden = !demo
  document.querySelector('#description').textContent = description
  if (demo) {
    document.querySelector('#desktop').src = screenshot('studio')
  } else if (mini) {
    document.querySelector('#example-title').textContent = titles[view][zh ? 1 : 0]
    examples.querySelectorAll('[data-example]').forEach(el => { el.hidden = el.dataset.example !== view })
    original.href = pool ? (zh ? './results-zh.jpg' : './results.jpg') : screenshot(view)
  } else if (pool) {
    comparison.querySelectorAll('img').forEach(img => {
      const before = img.dataset.asset === 'orders'
      if (zh) img.alt = before ? '导入的三笔门店订单，对账结果为空' : '第一笔和第三笔金额一致，第二笔 RF-102 的结果为优惠券抵扣'
      const src = './' + img.dataset.asset + (zh ? '-zh' : '') + '.jpg'
      img.closest('a').href = src
      loadPreview(img, src)
    })
  } else {
    zoom.href = screenshot(view)
    loadPreview(preview, screenshot(view))
    preview.alt = description
    zoom.setAttribute('aria-label', (zh ? '放大查看，' : 'Enlarge image. ') + description)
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
show(compact.matches ? 'pool' : 'studio')

// Keep the visitor's place when inspecting a high-resolution screenshot.
const viewer = document.querySelector('#viewer')
const scrollBox = viewer.querySelector('.image-scroll')
const magnify = viewer.querySelector('#magnify')
function setZoom(large) {
  scrollBox.classList.toggle('large', large)
  magnify.setAttribute('aria-pressed', String(large))
  magnify.textContent = large ? (zh ? '适应窗口' : 'Fit') : (zh ? '放大' : 'Zoom')
}
document.querySelectorAll('#zoom, #comparison a, #original').forEach(link => {
  link.onclick = event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const img = link.querySelector('img')
    const full = scrollBox.querySelector('img')
    full.alt = img ? img.alt : document.querySelector('#description').textContent
    viewer.querySelector('#image-title').textContent = link === original
      ? document.querySelector('#example-title').textContent
      : link === zoom ? document.querySelector('.tabs [aria-pressed=true] span').textContent : link.querySelector('span').textContent
    const enlarged = link === original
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
