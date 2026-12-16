import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
const base = 'https://www.pulsarpoint.com'
const routes = [
  '/',
  '/services',
  '/company/about_us',
  '/company/contact_us',
  '/company/privacy_policy',
  ...[
    'penetration_testing',
    'internal_penetration_testing',
    'vulnerability_scanning',
    'cloud_security_testing',
    'mobile_application_testing',
    'web_application_testing',
  ].map((s) => '/services/' + s),
]
const read = (path) => readFileSync('dist' + path, 'utf8')
const file = (path) => (path === '/' ? '/index.html' : path + '.html')
test('public inventory, canonical URLs, navigation and single form', () => {
  const pages = readdirSync('dist', { recursive: true }).filter((name) => name.endsWith('.html'))
  assert.deepEqual(pages.sort(), [...routes, '/404'].map((r) => file(r).slice(1)).sort())
  const titles = new Set()
  for (const route of routes.concat('/404')) {
    const html = read(file(route))
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, route)
    assert.equal((html.match(/<form[ >]/g) || []).length, route === '/company/contact_us' ? 1 : 0, route)
    if (route !== '/company/contact_us') assert.doesNotMatch(html, /challenges\.cloudflare\.com/)
    else
      for (const field of ['name', 'email', 'message'])
        assert.match(html, new RegExp('name="' + field + '"'))
    if (route !== '/404') assert.ok(html.includes('rel="canonical" href="' + base + route + '"'), route)
    assert.doesNotMatch(
      html,
      /\/quote\b|get a quote|\/admin\b|\.tsx|href="[^"]*example\.com|RESEND_API_KEY|TURNSTILE_SECRET_KEY/i,
    )
    titles.add(html.match(/<title>(.+?)<\/title>/)?.[1])
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!url.startsWith('/') && !url.startsWith('#')) continue
      const [path, anchor] = url.split('#')
      if (!path || routes.includes(path)) {
        if (anchor)
          assert.ok(read(file(path || route)).includes('id="' + anchor + '"'), route + ' → ' + url)
      } else assert.ok(existsSync('dist' + path), route + ' → ' + url)
    }
  }
  assert.equal(titles.size, pages.length)
  assert.equal((read('/index.html').match(/data-example=/g) || []).length, 6)
  assert.ok(!existsSync('dist/reference'))
})
test('sitemap has exactly the production pages', () => {
  const entries = [...read('/sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.deepEqual(entries.sort(), routes.map((p) => base + p).sort())
})
test('three ungated PDFs are readable examples', async () => {
  for (const service of ['web', 'mobile', 'cloud']) {
    const pdf = await PDFDocument.load(readFileSync('dist/reports/report-' + service + '-demo.pdf'))
    assert.equal(pdf.getPageCount(), 1)
    assert.match(pdf.getTitle(), /sample report/)
  }
})
