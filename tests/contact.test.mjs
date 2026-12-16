import test from 'node:test'
import assert from 'node:assert/strict'
import worker, { contact } from '../worker/index.ts'
const origin = 'https://www.pulsarpoint.com'
const contactURL = origin + '/api/contact'
const valid = {
  name: 'Test User',
  email: 'test@example.org',
  message: 'Can we discuss our mobile app?',
  token: 'unit-test',
  requestId: '39e08533-2b62-4fe7-8c7d-b363b6540111',
}
const env = {
  CONTACT_FROM: 'web@example.com',
  CONTACT_TO: 'team@example.com',
  RESEND_API_KEY: 'mail-secret',
  TURNSTILE_SECRET_KEY: 'verification-secret',
  CONTACT_LIMIT: {
    async limit() {
      return { success: true }
    },
  },
}
function request(changes = {}, options = {}) {
  const headers = {
    origin,
    'content-type': 'application/json',
    'cf-connecting-ip': '192.0.2.1',
    ...options.headers,
  }
  return new Request(contactURL, {
    method: 'POST',
    body: JSON.stringify({ ...valid, ...changes }),
    ...options,
    headers,
  })
}
const success = { success: true, hostname: 'www.pulsarpoint.com', action: 'contact' }
const calls = []
async function fake(url, init) {
  calls.push({ url, ...init, body: JSON.parse(init.body) })
  return Response.json(url.includes('siteverify') ? success : { id: 'abc' })
}
test('verifies challenge before delivery, fixes sender and recipient and deduplicates retries', async () => {
  const ips = []
  const config = {
    ...env,
    CONTACT_LIMIT: {
      async limit({ key }) {
        ips.push(key)
        return { success: true }
      },
    },
  }
  for (let i = 0; i < 2; i++) {
    const response = await contact(
      request({ name: '  Test User ', to: 'injected@example.org' }),
      config,
      fake,
    )
    assert.deepEqual(await response.json(), { ok: true })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
  }
  assert.deepEqual(ips, ['192.0.2.1', '192.0.2.1'])
  assert.equal(calls.length, 4)
  assert.equal(calls[0].url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
  assert.deepEqual(calls[0].body, {
    secret: env.TURNSTILE_SECRET_KEY,
    response: valid.token,
    remoteip: ips[0],
  })
  assert.equal(calls[1].url, 'https://api.resend.com/emails')
  assert.equal(calls[1].headers.Authorization, 'Bearer mail-secret')
  assert.equal(calls[1].headers['Idempotency-Key'], 'contact/' + valid.requestId)
  assert.equal(calls[1].headers['Idempotency-Key'], calls[3].headers['Idempotency-Key'])
  assert.deepEqual(calls[1].body, {
    to: [env.CONTACT_TO],
    from: 'PulsarPoint Website <web@example.com>',
    subject: 'PulsarPoint website inquiry',
    reply_to: valid.email,
    text: 'Name: Test User\nEmail: test@example.org\n\nCan we discuss our mobile app?',
  })
})
test('rejects invalid or untrusted requests before external calls', async () => {
  let attempted = 0
  const blocked = async () => {
    attempted++
    throw new Error('unexpected')
  }
  const cases = [
    [new Request(contactURL), 405],
    [request({}, { headers: { origin: 'https://another.example' } }), 403],
    [request({}, { headers: { 'content-type': 'text/plain' } }), 415],
    [request({}, { body: 'bad json' }), 400],
    [request({}, { headers: { 'content-length': '40000' } }), 413],
    [request({ message: 'a'.repeat(32769) }), 413],
    [request({ name: '' }), 400],
    [request({ name: 'x\ry' }), 400],
    [request({ name: 'n'.repeat(101) }), 400],
    [request({ email: 'invalid' }), 400],
    [request({ email: 'test@example.com\nBcc:someone@example.com' }), 400],
    [request({ message: '   ' }), 400],
    [request({ message: 'a'.repeat(4001) }), 400],
    [request({ message: {} }), 400],
    [request({ requestId: 'bad' }), 400],
    [request({ token: '' }), 400],
    [request({ token: 'x'.repeat(2049) }), 400],
    [request(), 503, { ...env, RESEND_API_KEY: '' }],
    [request(), 503, { ...env, TURNSTILE_SECRET_KEY: '' }],
    [
      request(),
      429,
      {
        ...env,
        CONTACT_LIMIT: {
          async limit() {
            return { success: false }
          },
        },
      },
    ],
    [
      request(),
      503,
      {
        ...env,
        CONTACT_LIMIT: {
          async limit() {
            throw Error()
          },
        },
      },
    ],
  ]
  for (const [req, status, conf = env] of cases) {
    const res = await contact(req, conf, blocked)
    assert.equal(res.status, status)
    if (status === 429) assert.equal(res.headers.get('retry-after'), '60')
    assert.ok((await res.json()).error)
  }
  assert.equal(attempted, 0)
})
test('accepts exact field limits', async () => {
  const res = await contact(
    request({ name: 'a'.repeat(100), message: 'é'.repeat(4000), token: 's'.repeat(2048) }),
    env,
    async (url) => Response.json(url.includes('siteverify') ? success : { id: 'abc' }),
  )
  assert.equal(res.status, 200)
})
test('denies invalid challenges and checks action and hostname', async () => {
  for (const value of [
    { success: false },
    { ...success, action: 'signup' },
    { ...success, hostname: 'wrong.example.com' },
    null,
  ]) {
    let count = 0
    const res = await contact(request(), env, async () => {
      count++
      return Response.json(value)
    })
    assert.equal(res.status, 403)
    assert.equal(count, 1)
  }
})
test('provider failures cannot produce confirmation or echo credentials', async () => {
  for (const [step, reply, status] of [
    [1, () => new Response('error', { status: 500 }), 503],
    [
      1,
      () => {
        throw Error('secret')
      },
      503,
    ],
    [2, () => new Response('private', { status: 400 }), 502],
    [2, () => Response.json({}), 502],
    [
      2,
      () => {
        throw Error('secret')
      },
      503,
    ],
    [2, () => new Response('not-json'), 503],
  ]) {
    let count = 0
    const res = await contact(request(), env, async () =>
      ++count === step ? reply() : Response.json(success),
    )
    assert.equal(count, step)
    assert.equal(res.status, status)
    assert.doesNotMatch(await res.text(), /secret|private|test@example/)
  }
})
test('other paths go to the static asset binding without consuming the contact limit', async () => {
  const req = new Request(origin + '/services')
  const res = await worker.fetch(req, {
    ASSETS: {
      fetch(r) {
        assert.equal(req, r)
        return new Response('static')
      },
    },
  })
  assert.equal(await res.text(), 'static')
})
