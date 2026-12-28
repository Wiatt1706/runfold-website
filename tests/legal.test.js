const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const path = require('node:path')

const read = name => readFileSync(path.join(__dirname, '..', name), 'utf8')
const home = read('index.html')
const sections = ['terms', 'billing', 'training', 'privacy', 'license', 'contact']

for (const name of ['legal.html', 'legal-en.html']) {
  test(name + ' exposes the same sections and navigation without JavaScript', () => {
    const page = read(name)
    assert.deepEqual([...page.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]), sections)
    for (const id of sections) assert.ok(page.includes('href="#' + id + '"'))
    const targets = [...home.matchAll(/href="\.\/legal-en\.html#([^"]+)"/g)].map(m => m[1])
    assert.deepEqual(new Set(targets), new Set(sections))
    assert.match(page, /https:\/\/github.com\/Wiatt1706\/runfold\/blob\/main\/LICENSE/)
    assert.match(page, /https:\/\/x.com\/ShenBo00298668/)
  })
}

test('provide prominent disclosures before payment inquiries and package links', () => {
  const intro = home.slice(home.indexOf('class="notice intro-notice"'), home.indexOf('class="benefits"'))
  assert.match(intro, /legal-en.html#terms/)
  assert.match(intro, /legal-en.html#privacy/)
  const billing = home.slice(home.indexOf('id="pricing"'), home.indexOf('class="quick-plans"'))
  const download = home.slice(home.indexOf('id="download"'), home.indexOf('class="packages"'))
  assert.match(billing, /legal-en.html#billing/)
  assert.match(billing, /legal-en.html#terms/)
  assert.match(download, /legal-en.html#privacy/)
  assert.match(download, /legal-en.html#license/)
  assert.match(download, /id="source-code"/)
  assert.doesNotMatch(home, /永久免费|文件秒传|最高优先级/)
})

test('product training and user-run workflows are consistent across languages', () => {
  const zh = read('legal.html')
  const en = read('legal-en.html')
  assert.doesNotMatch(home + zh + en, /流程定制|定制费用|为你编写流程|custom workflow|custom development|custom work/i)
  assert.match(home, /id="training"/)
  assert.match(home, /legal-en.html#training/)
  assert.match(zh, /个人工作室/)
  assert.match(zh, /流程由你自行搭建、测试、授权和运行/)
  assert.match(en, /You build, test, authorize and run your workflows/)
  for (const html of [home, zh, en]) {
    const training = html.split('id="training">')[1].split(/<\/(?:article|section)>/)[0]
    assert.ok(training.includes('https://x.com/ShenBo00298668'))
  }
})
