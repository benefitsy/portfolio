import { describe, test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// Nécessite PostgreSQL. Utiliser une base dédiée :  DB_NAME=portfolio_test npm run test:integration
const enabled = process.env.RUN_INTEGRATION === '1'

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF')

describe('API portfolio (intégration)', { skip: !enabled && 'définir RUN_INTEGRATION=1' }, () => {
  let server, pool, base, token, uploadDir

  before(async () => {
    process.env.NODE_ENV = 'test'
    uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-test-'))
    process.env.UPLOAD_DIR = uploadDir
    const { default: app } = await import('../../src/app.js')
    ;({ pool } = await import('../../src/config/db.js'))
    const { migrate } = await import('../../src/db/migrate.js')
    const { seed } = await import('../../src/db/seed.js')
    await migrate()
    await seed()
    server = app.listen(0)
    base = `http://127.0.0.1:${server.address().port}`
    const login = await call('POST', '/api/auth/login', { body: { username: 'admin', password: 'ChangeMe123!' } })
    token = login.body.token
  })

  after(async () => {
    await new Promise((resolve) => server.close(resolve))
    await pool.end()
    fs.rmSync(uploadDir, { recursive: true, force: true })
  })

  /** Appel HTTP réel ; renvoie { status, body, headers }. */
  async function call(method, url, { body, auth = false, form } = {}) {
    const headers = {}
    if (auth) headers.Authorization = `Bearer ${token}`
    let payload
    if (form) payload = form
    else if (body !== undefined) {
      headers['Content-Type'] = 'application/json'
      payload = JSON.stringify(body)
    }
    const res = await fetch(base + url, { method, headers, body: payload })
    const text = await res.text()
    let parsed = null
    try { parsed = text ? JSON.parse(text) : null } catch { parsed = text }
    return { status: res.status, body: parsed, headers: res.headers }
  }

  const upload = (file, name, type) => {
    const form = new FormData()
    form.append('file', new Blob([file], { type }), name)
    return form
  }

  test('santé de l’API et de la base', async () => {
    const r = await call('GET', '/api/health')
    assert.equal(r.status, 200)
    assert.equal(r.body.status, 'ok')
  })

  test('contenu public initial (profil, compétences, projets dans l’ordre du CV)', async () => {
    const profile = await call('GET', '/api/profile')
    assert.equal(profile.body.fullName, 'RANDRIANTINA Benefitsy Andréo')
    const skills = await call('GET', '/api/skills')
    assert.ok(skills.body.length >= 15)
    const projects = await call('GET', '/api/projects')
    assert.equal(projects.body[0].title, 'Vente à Pharmacie')
    assert.deepEqual(projects.body[0].stack, ['React.js', 'Spring Boot', 'PostgreSQL'])
    const edu = await call('GET', '/api/educations')
    assert.equal(edu.body[0].period, '2024 - 2025')
    const exp = await call('GET', '/api/experiences')
    assert.equal(exp.body[0].startDate, '2024-06-18')
  })

  describe('authentification', () => {
    test('refuse sans token, avec faux token, et avec mauvais identifiants', async () => {
      assert.equal((await call('GET', '/api/admin/dashboard')).status, 401)
      const bad = await call('GET', '/api/admin/dashboard')
      assert.equal(bad.body.error, 'Non authentifié')
      const forged = await fetch(`${base}/api/admin/dashboard`, { headers: { Authorization: `Bearer ${token}x` } })
      assert.equal(forged.status, 401)
      const wrong = await call('POST', '/api/auth/login', { body: { username: 'admin', password: 'nope' } })
      assert.equal(wrong.status, 401)
      const empty = await call('POST', '/api/auth/login', { body: {} })
      assert.equal(empty.status, 400)
      assert.ok(empty.body.fieldErrors.username)
    })

    test('le login renvoie le contrat attendu par le frontend', async () => {
      const r = await call('POST', '/api/auth/login', { body: { username: 'admin', password: 'ChangeMe123!' } })
      assert.equal(r.status, 200)
      assert.deepEqual(Object.keys(r.body).sort(), ['email', 'expiresInMs', 'fullName', 'token', 'tokenType', 'username'])
      assert.equal(r.body.tokenType, 'Bearer')
      assert.equal(r.body.expiresInMs, 24 * 3600 * 1000)
    })
  })

  test('compétences : CRUD complet avec validation', async () => {
    const invalid = await call('POST', '/api/admin/skills', { auth: true, body: { name: '', category: 'X', level: 150 } })
    assert.equal(invalid.status, 400)
    assert.ok(invalid.body.fieldErrors.name && invalid.body.fieldErrors.category && invalid.body.fieldErrors.level)

    const created = await call('POST', '/api/admin/skills', { auth: true, body: { name: 'Docker', category: 'TOOLS', level: 70 } })
    assert.equal(created.status, 201)
    const id = created.body.id

    const updated = await call('PUT', `/api/admin/skills/${id}`, { auth: true, body: { name: 'Docker', category: 'TOOLS', level: 75 } })
    assert.equal(updated.body.level, 75)
    assert.ok((await call('GET', '/api/skills')).body.some((s) => s.id === id))

    assert.equal((await call('DELETE', `/api/admin/skills/${id}`, { auth: true })).status, 204)
    assert.equal((await call('GET', `/api/skills/${id}`)).status, 404)
    assert.equal((await call('GET', '/api/skills/abc')).status, 400)
  })

  test('expériences : dates, tags et cohérence début/fin', async () => {
    const bad = await call('POST', '/api/admin/experiences', {
      auth: true, body: { role: 'Dev', company: 'ACME', startDate: '2025-02-01', endDate: '2025-01-01' }
    })
    assert.equal(bad.status, 400)
    assert.ok(bad.body.fieldErrors.endDate)

    const ok = await call('POST', '/api/admin/experiences', {
      auth: true, body: { role: 'Dev', company: 'ACME', startDate: '2025-01-01', endDate: '2025-02-01', tags: 'Node, Express ,, ' }
    })
    assert.equal(ok.status, 201)
    assert.deepEqual(ok.body.tags, ['Node', 'Express'])
    assert.equal(ok.body.startDate, '2025-01-01')
    assert.equal((await call('GET', '/api/experiences')).body[0].id, ok.body.id) // le plus récent d'abord
    await call('DELETE', `/api/admin/experiences/${ok.body.id}`, { auth: true })
  })

  test('formations : création, tri par période, suppression', async () => {
    const created = await call('POST', '/api/admin/educations', {
      auth: true, body: { period: '2025 - 2026', title: 'Master', school: 'EMIT' }
    })
    assert.equal(created.status, 201)
    assert.equal((await call('GET', '/api/educations')).body[0].period, '2025 - 2026')
    assert.equal((await call('DELETE', `/api/admin/educations/${created.body.id}`, { auth: true })).status, 204)
  })

  test('profil : mise à jour, liens sûrs, photo et CV servis par /api/files', async () => {
    const original = (await call('GET', '/api/profile')).body

    const unsafe = await call('PUT', '/api/admin/profile', {
      auth: true, body: { ...original, githubUrl: 'javascript:alert(1)' }
    })
    assert.equal(unsafe.status, 400)
    assert.ok(unsafe.body.fieldErrors.githubUrl)

    const updated = await call('PUT', '/api/admin/profile', {
      auth: true, body: { ...original, bio: 'Nouvelle bio', githubUrl: 'https://github.com/test' }
    })
    assert.equal(updated.body.bio, 'Nouvelle bio')
    assert.equal((await call('GET', '/api/profile')).body.githubUrl, 'https://github.com/test')

    const photo = await call('POST', '/api/admin/profile/photo', { auth: true, form: upload(PNG, 'moi.png', 'image/png') })
    assert.equal(photo.status, 200)
    assert.match(photo.body.photoUrl, /^\/api\/files\/images\/[\w-]+\.png$/)
    const served = await fetch(base + photo.body.photoUrl)
    assert.equal(served.status, 200)
    assert.equal(served.headers.get('content-type'), 'image/png')

    const before = fs.readdirSync(path.join(uploadDir, 'images')).length
    await call('POST', '/api/admin/profile/photo', { auth: true, form: upload(PNG, 'autre.png', 'image/png') })
    assert.equal(fs.readdirSync(path.join(uploadDir, 'images')).length, before, 'l’ancienne photo doit être supprimée')

    const cv = await call('POST', '/api/admin/profile/cv', { auth: true, form: upload(PDF, 'cv.pdf', 'application/pdf') })
    assert.match(cv.body.cvUrl, /^\/api\/files\/cv\/[\w-]+\.pdf$/)
    assert.equal((await fetch(base + cv.body.cvUrl)).headers.get('content-type'), 'application/pdf')

    const wrongType = await call('POST', '/api/admin/profile/cv', { auth: true, form: upload(Buffer.from('texte'), 'cv.txt', 'text/plain') })
    assert.equal(wrongType.status, 400)
    const noFile = await call('POST', '/api/admin/profile/photo', { auth: true, form: new FormData() })
    assert.equal(noFile.status, 400)

    // Remise en état du profil et des fichiers.
    await call('PUT', '/api/admin/profile', { auth: true, body: { ...original, githubUrl: null } })
  })

  test('projets : CRUD, images multiples, suppression des fichiers, recherche paginée', async () => {
    const created = await call('POST', '/api/admin/projects', {
      auth: true, body: { title: 'Projet Test', subtitle: 'Web', stack: 'Vue, Node', features: 'A, B', githubUrl: 'https://github.com/x/y' }
    })
    assert.equal(created.status, 201)
    const id = created.body.id
    assert.deepEqual(created.body.stack, ['Vue', 'Node'])

    const before = fs.readdirSync(path.join(uploadDir, 'images')).length
    const first = await call('POST', `/api/admin/projects/${id}/images`, { auth: true, form: upload(PNG, 'a.png', 'image/png') })
    assert.equal(first.status, 201)
    const second = await call('POST', `/api/admin/projects/${id}/images`, { auth: true, form: upload(PNG, 'b.png', 'image/png') })
    assert.equal(second.body.images.length, 2)
    assert.deepEqual(second.body.images.map((i) => i.displayOrder), [0, 1])
    assert.ok(second.body.images.every((i) => i.id && i.imageUrl.startsWith('/api/files/images/')))

    const ghost = await call('POST', '/api/admin/projects/99999/images', { auth: true, form: upload(PNG, 'c.png', 'image/png') })
    assert.equal(ghost.status, 404)
    assert.equal(fs.readdirSync(path.join(uploadDir, 'images')).length, before + 2, 'aucun fichier orphelin')

    const removed = await call('DELETE', `/api/admin/projects/${id}/images/${second.body.images[0].id}`, { auth: true })
    assert.equal(removed.status, 204)
    assert.equal((await call('GET', `/api/projects/${id}`)).body.images.length, 1)

    const search = await call('GET', '/api/projects/search?keyword=vue&page=0&size=5')
    assert.equal(search.body.totalElements, 1)
    assert.equal(search.body.content[0].title, 'Projet Test')
    assert.equal((await call('GET', '/api/projects/search?keyword=%25')).body.totalElements, 0) // % traité littéralement

    assert.equal((await call('PUT', `/api/admin/projects/${id}`, { auth: true, body: { title: 'Renommé' } })).body.title, 'Renommé')
    assert.equal((await call('DELETE', `/api/admin/projects/${id}`, { auth: true })).status, 204)
    assert.equal(fs.readdirSync(path.join(uploadDir, 'images')).length, before, 'les images du projet supprimé sont effacées du disque')
    assert.equal((await call('GET', `/api/projects/${id}`)).status, 404)
  })

  test('messages : formulaire public, liste paginée, lu / non lu, suppression', async () => {
    const tooShort = await call('POST', '/api/messages', { body: { nom: 'A', email: 'a@b.mg', sujet: 'Hello', message: 'court' } })
    assert.equal(tooShort.status, 400)
    assert.equal(tooShort.body.fieldErrors.message, 'Le message doit contenir au moins 10 caractères.')

    const sent = await call('POST', '/api/messages', {
      body: { nom: 'Hery', email: 'hery@example.com', sujet: 'Collaboration', message: 'Bonjour, parlons de votre projet.' }
    })
    assert.equal(sent.status, 201)
    assert.equal(sent.body.lu, false)
    const id = sent.body.id

    assert.equal((await call('GET', '/api/admin/messages')).status, 401)
    const unread = await call('GET', '/api/admin/messages?lu=false&page=0&size=5', { auth: true })
    for (const key of ['content', 'totalPages', 'totalElements', 'number', 'size']) assert.ok(key in unread.body, key)
    assert.ok(unread.body.content.some((m) => m.id === id))

    const read = await call('PATCH', `/api/admin/messages/${id}/read`, { auth: true })
    assert.equal(read.body.lu, true)
    assert.ok(!(await call('GET', '/api/admin/messages?lu=false', { auth: true })).body.content.some((m) => m.id === id))

    assert.equal((await call('DELETE', `/api/admin/messages/${id}`, { auth: true })).status, 204)
    assert.equal((await call('GET', `/api/admin/messages/${id}`, { auth: true })).status, 404)
  })

  test('tableau de bord : compteurs cohérents avec les listes', async () => {
    const stats = (await call('GET', '/api/admin/dashboard', { auth: true })).body
    assert.equal(stats.totalSkills, (await call('GET', '/api/skills')).body.length)
    assert.equal(stats.totalProjects, (await call('GET', '/api/projects')).body.length)
    assert.equal(stats.totalEducations, (await call('GET', '/api/educations')).body.length)
    assert.equal(typeof stats.unreadMessages, 'number')
  })

  test('erreurs uniformes : JSON cassé, route inconnue', async () => {
    const broken = await fetch(`${base}/api/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' })
    assert.equal(broken.status, 400)
    const unknown = await call('GET', '/api/nimporte')
    assert.equal(unknown.status, 404)
    assert.ok(unknown.body.timestamp && unknown.body.path)
  })
})
