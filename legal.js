// Keep the current section when switching languages, including after scrolling.
const links = [...document.querySelectorAll('nav a')].reverse()
const toggle = document.getElementById('switch')
let active
function updateSection() {
  const bottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight
  // Several short sections may share the last scroll position on tall screens.
  const target = links.find(a => a.hash === location.hash)
  const top = a => document.querySelector(a.hash).getBoundingClientRect().top
  const current = bottom
    ? (target && top(target) >= 60 ? target : links[0])
    : links.find(a => top(a) <= 90)
  if (active === current) return
  active?.removeAttribute('aria-current')
  current?.setAttribute('aria-current', 'location')
  toggle.hash = current?.hash || ''
  active = current
}
window.addEventListener('scroll', updateSection, {passive:true})
window.addEventListener('resize', updateSection)
window.addEventListener('load', updateSection)
window.addEventListener('hashchange', updateSection)
