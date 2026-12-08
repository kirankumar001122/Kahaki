import { strict as assert } from 'node:assert'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { normalizeFacultyName } from './_facultyName.js'
import { makeAdminToken } from './_adminAuth.js'
import handler from './admin/content.js'

test('removes full stops and separates adjacent initials', () => {
  assert.equal(normalizeFacultyName('VASANTH KUMAR N G'), 'VASANTH KUMAR N G')
  assert.equal(normalizeFacultyName('ARUN S A'), 'ARUN S A')
  assert.equal(normalizeFacultyName('  ASHWINI M  '), 'ASHWINI M')
  assert.equal(normalizeFacultyName('...'), '')
  assert.equal(normalizeFacultyName('SAI KEERTHANA H'), 'SAI KEERTHANA H')
})

test('admin create and update store normalized names without altering faculty details', async () => {
  const keys = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'ADMIN_PHONE', 'ADMIN_PASSWORD', 'ADMIN_SECRET']
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]))
  const received = []
  const server = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const payload = JSON.parse(body)
    received.push(payload)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ id: 'existing-id', ...payload }))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    process.env.SUPABASE_URL = `http://127.0.0.1:${server.address().port}`
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
    process.env.ADMIN_PHONE = 'test-phone'
    process.env.ADMIN_PASSWORD = 'test-password'
    process.env.ADMIN_SECRET = 'test-secret'
    const token = makeAdminToken()
    const body = {
      id: 'existing-id', full_name: 'ARUN S.A.', designation: 'Faculty',
      qualifications: ['M.Sc.', 'B.Ed.'], professional_profile: 'Arun S. A. teaches mathematics.',
    }
    for (const method of ['POST', 'PATCH']) {
      let result
      const res = {
        setHeader() {},
        status(code) { this.statusCode = code; return this },
        json(value) { result = value; return this },
      }
      await handler({ method, headers: { authorization: `Bearer ${token}` }, query: { resource: 'faculty' }, body }, res)
      assert.equal(res.statusCode, method === 'POST' ? 201 : 200)
      assert.equal(result.item.full_name, 'ARUN S A')
    }
    assert.equal(received.length, 2)
    for (const payload of received) {
      assert.equal(payload.full_name, 'ARUN S A')
      assert.deepEqual(payload.qualifications, ['M.Sc.', 'B.Ed.'])
      assert.equal(payload.professional_profile, body.professional_profile)
    }
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key]
      else process.env[key] = previous[key]
    }
  }
})
