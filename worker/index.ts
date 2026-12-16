interface Env {
  ASSETS: Fetcher
  CONTACT_LIMIT: RateLimit
  CONTACT_FROM: string
  CONTACT_TO: string
  TURNSTILE_SECRET_KEY: string
  RESEND_API_KEY: string
}

const maxBytes = 32768
const unavailable = 'We could not confirm delivery. Please retry or email us directly.'
const invalid = 'Enter your name, a valid email address and a message of up to 4,000 characters.'
const verification = 'Verification failed. Please complete a new check and try again.'

function reply(status: number, error?: string, extra: Record<string, string> = {}) {
  return Response.json(error ? { error } : { ok: true }, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  })
}

async function readPayload(request: Request) {
  if (Number(request.headers.get('content-length')) > maxBytes) throw new RangeError()
  const reader = request.body?.getReader()
  if (!reader) return null
  const bytes = new Uint8Array(maxBytes)
  let offset = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (offset + value.length > maxBytes) {
      await reader.cancel()
      throw new RangeError()
    }
    bytes.set(value, offset)
    offset += value.length
  }
  return JSON.parse(
    new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(bytes.subarray(0, offset)),
  )
}
function field(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}
function validEmail(email: string) {
  return (
    email.length <= 254 &&
    /^[^\s@<>\x00-\x1f,;]+@[^\s@<>\x00-\x1f,;.]+(?:\.[^\s@<>\x00-\x1f,;.]+)+$/.test(email)
  )
}

export async function contact(request: Request, env: Env, send: typeof fetch = fetch) {
  const url = new URL(request.url)
  if (request.method !== 'POST') return reply(405, 'Use POST.', { Allow: 'POST' })
  if (request.headers.get('origin') !== url.origin) return reply(403, 'Invalid origin.')
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json')
    return reply(415, 'Use JSON.')
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  try {
    const limit = await env.CONTACT_LIMIT.limit({ key: ip })
    if (!limit.success)
      return reply(429, 'Too many attempts. Please wait a minute before trying again.', {
        'Retry-After': '60',
      })
  } catch {
    return reply(503, unavailable)
  }
  let input
  try {
    input = await readPayload(request)
  } catch (error) {
    return reply(error instanceof RangeError ? 413 : 400, invalid)
  }
  const name = field(input?.name),
    email = field(input?.email),
    message = field(input?.message)
  const token = field(input?.token),
    requestId = field(input?.requestId)
  if (
    !name ||
    name.length > 100 ||
    /[\x00-\x1f]/.test(name) ||
    !validEmail(email) ||
    !message ||
    message.length > 4000 ||
    message.includes('\0')
  )
    return reply(400, invalid)
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))
    return reply(400, 'Reload the page and try again.')
  if (!token || token.length > 2048) return reply(400, verification)
  if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY || !env.CONTACT_TO || !env.CONTACT_FROM)
    return reply(503, unavailable)
  try {
    const verify = await send('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(7000),
    })
    if (!verify.ok) return reply(503, unavailable)
    const challenge = await verify.json<{ success?: boolean; hostname?: string; action?: string }>()
    if (
      challenge?.success !== true ||
      challenge.hostname !== url.hostname ||
      challenge.action !== 'contact'
    )
      return reply(403, verification)
    const delivery = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'contact/' + requestId,
      },
      body: JSON.stringify({
        from: 'PulsarPoint Website <' + env.CONTACT_FROM + '>',
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: 'PulsarPoint website inquiry',
        text: ['Name: ' + name, 'Email: ' + email, '', message].join('\n'),
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!delivery.ok) return reply(502, unavailable)
    const receipt = await delivery.json<{ id?: string }>()
    return field(receipt?.id) ? reply(200) : reply(502, unavailable)
  } catch {
    return reply(503, unavailable)
  }
}

export default {
  async fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname === '/api/contact') return contact(request, env)
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>
