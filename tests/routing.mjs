// Run against a local Wrangler instance only.
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
const origin = 'http://127.0.0.1:8796'
const get = (path, options) => fetch(origin + path, { redirect: 'manual', ...options })
for (const [, path] of readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(
  /<loc>https:\/\/www\.pulsarpoint\.com([^<]+)<\/loc>/g,
)) {
  const res = await get(path)
  assert.equal(res.status, 200, path)
  assert.match(res.headers.get('content-type'), /text\/html/)
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
  assert.ok((await res.text()).includes('href="https://www.pulsarpoint.com' + path + '"'))
}
for (const rule of readFileSync('public/_redirects', 'utf8').trim().split('\n')) {
  const [from, to, code] = rule.split(' ')
  const res = await get(from)
  assert.equal(res.status, Number(code), from)
  assert.equal(new URL(res.headers.get('location'), origin).pathname, to)
}
for (const path of [
  '/quote',
  '/quote/preview?quoteId=dummy',
  '/admin',
  '/no-such-page',
  '/reference/reports/report-web-demo.pdf',
]) {
  const res = await get(path)
  assert.equal(res.status, 404, path)
  assert.match(await res.text(), /Page not found/)
}
for (const s of ['web', 'mobile', 'cloud']) {
  const pdf = await get('/reports/report-' + s + '-demo.pdf')
  assert.equal(pdf.status, 200)
  assert.match(pdf.headers.get('content-type'), /application\/pdf/)
}
assert.equal((await get('/api/contact')).status, 405)
const res = await get('/api/contact', {
  method: 'POST',
  headers: { origin, 'content-type': 'application/json' },
  body: '{}',
})
assert.equal(res.status, 400)
console.log('Passed static page, alias, download, 404 and contact routing checks.')
