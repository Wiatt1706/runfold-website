// A self-contained preview. All coordinates refer to the local screenshot.
(() => {
  const byId = id => document.getElementById(id)
  const frame = byId('screen')
  const mouse = byId('mouse')
  const image = byId('desktop')
  const move = byId('move')
  const wheel = byId('wheel')
  const fine = byId('fine')
  const scale = byId('scale')
  const say = (en, cn) => { byId('feedback').textContent = zh ? cn : en }
  const labels = {
    move: ['Drag or use arrow keys to move', '拖动或按方向键移动鼠标'],
    left: ['Left click', '单击左键'], right: ['Right click', '单击右键'],
    wheel: ['Slide to scroll, tap for middle click', '上下滑动滚屏，点按中键'],
    fine: ['Precision mode', '精细模式'], scale: ['Toggle zoom', '切换缩放']
  }
  for (const [id, label] of Object.entries(labels)) {
    const el = byId(id)
    el.title = label[zh ? 1 : 0]
    el.setAttribute('aria-label', el.title)
  }

  let x, y, precision, zoomed, drag
  function place(left, top) {
    x = Math.max(6, Math.min(frame.clientWidth - mouse.offsetWidth - 6, left))
    y = Math.max(6, Math.min(frame.clientHeight - mouse.offsetHeight - 6, top))
    mouse.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
  }
  function setPrecision(enabled) {
    precision = enabled
    fine.setAttribute('aria-pressed', String(enabled))
    mouse.classList.toggle('precise', enabled)
    if (enabled) say('Precision on', '精细模式已开启')
    else say('Normal speed', '普通移动')
  }
  function setZoom(enabled) {
    zoomed = enabled
    scale.setAttribute('aria-pressed', String(enabled))
    scale.querySelector('span').textContent = enabled ? '2×' : '1×'
    // Zoom around the tip, keeping it attached to the same screen pixel.
    image.style.transformOrigin = x + 'px ' + y + 'px'
    image.style.transform = enabled ? 'scale(2)' : ''
    if (enabled) say('Zoomed in', '已放大至 2 倍')
    else say('Original size', '已恢复原图')
  }
  function reset() {
    if (!frame.clientWidth) return
    drag = null
    mouse.classList.remove('dragging')
    place(frame.clientWidth * .61, frame.clientHeight * .44)
    setPrecision(false)
    setZoom(false)
    image.style.objectPosition = ''
    say('Ready', '就绪')
  }
  byId('reset').onclick = reset
  fine.onclick = () => setPrecision(!precision)
  scale.onclick = () => setZoom(!zoomed)
  for (const id of ['left', 'right']) byId(id).onclick = () => say(...labels[id])

  // Capture only the two draggable targets so visitors can still scroll the page.
  for (const btn of [move, wheel]) {
    btn.onpointerdown = e => {
      if (drag || e.button !== 0) return
      btn.setPointerCapture(e.pointerId)
      mouse.classList.add('dragging')
      drag = { id: e.pointerId, x, y, startX: e.clientX, startY: e.clientY, moved: false }
    }
    btn.onpointermove = e => {
      if (drag?.id !== e.pointerId) return
      const dx = e.clientX - drag.startX
      const dy = e.clientY - drag.startY
      if (!drag.moved && Math.hypot(dx, dy) < 4) return
      if (btn === wheel) {
        if (Math.abs(dy) < 7) return
        image.style.objectPosition = dy > 0 ? 'center top' : 'center bottom'
        if (dy > 0) say('Scroll up', '向上滚动')
        else say('Scroll down', '向下滚动')
        drag.startY = e.clientY
      } else {
        const speed = precision ? .3 : 1
        place(drag.x + dx * speed, drag.y + dy * speed)
        if (!drag.moved) {
          if (precision) say('Fine movement', '精细移动')
          else say('Moving', '移动鼠标')
        }
      }
      drag.moved = true
    }
    const tap = () => btn === move ? say(...labels.left) : say('Middle click', '单击中键')
    btn.onpointerup = e => {
      if (drag?.id !== e.pointerId) return
      if (!drag.moved) tap()
      drag = null
      mouse.classList.remove('dragging')
    }
    btn.onlostpointercapture = e => {
      if (e.pointerId === drag?.id) {
        drag = null
        mouse.classList.remove('dragging')
      }
    }
    btn.onclick = e => { if (!e.detail) tap() }
  }
  move.onkeydown = e => {
    const delta = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.key]
    if (!delta) return
    e.preventDefault()
    const step = precision ? 1 : 10
    place(x + step * delta[0], y + step * delta[1])
  }
  new ResizeObserver(reset).observe(frame)
  reset()
})()
