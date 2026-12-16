import { readFileSync } from 'node:fs'
const html = readFileSync('dist/company/contact_us.html', 'utf8')
const key = html.match(/data-sitekey="([a-zA-Z0-9_-]+)"/)?.[1]
if (!key || /^[123]x0{8}/.test(key)) {
  throw new Error(
    'Set PUBLIC_TURNSTILE_SITE_KEY to a production site key before deploying. See README.md.',
  )
}
