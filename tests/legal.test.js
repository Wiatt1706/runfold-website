const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const path = require('node:path')

const read = name => readFileSync(path.join(__dirname, '..', name), 'utf8')
const home = read('index.html')
const sections = ['terms', 'billing', 'custom', 'privacy', 'license', 'contact']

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
  const billing = home.slice(home.indexOf('id="pricing"'), home.indexOf('class="quick-plans"'))
  const download = home.slice(home.indexOf('id="download"'), home.indexOf('class="packages"'))
  assert.match(billing, /legal-en.html#billing/)
  assert.match(billing, /legal-en.html#terms/)
  assert.match(download, /legal-en.html#privacy/)
  assert.match(download, /legal-en.html#license/)
  assert.match(download, /id="source-code"/)
  assert.doesNotMatch(home, /永久免费|文件秒传|最高优先级/)
})
