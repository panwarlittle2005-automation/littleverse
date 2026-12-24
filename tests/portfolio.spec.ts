import { test, expect } from '@playwright/test'
import { blank, roomKeys } from '../lib/model'
import { walkable, axis, locate } from '../lib/world'
const headers = { origin: 'http://127.0.0.1:3100', 'x-lv': '1' }
const password = process.env.LV_TEST_PASSWORD
test('all rooms have an open route, solid walls and room detection', () => {
  for (let i = 0; i < 8; i++) {
    const n = axis(i),
      keys = [...roomKeys]
    for (let d = 3; d < 26; d += 0.18) expect(walkable(n.x * d, n.z * d, keys)).toBeTruthy()
    expect(walkable(n.x * 31, n.z * 31, keys)).toBeFalsy()
    expect(walkable(n.x * 14 + n.z * 3, n.z * 14 - n.x * 3, keys)).toBeFalsy()
    expect(
      walkable(
        n.x * 14,
        n.z * 14,
        keys.filter((k) => k !== keys[i])
      )
    ).toBeFalsy()
    expect(locate(n.x * 19, n.z * 19)).toBe(keys[i])
  }
  expect(walkable(0, 0, [...roomKeys])).toBeFalsy()
})
test('unauthorised reads, writes and cross-site form posts are rejected', async ({ request }) => {
  expect((await request.get('/api/admin')).status()).toBe(401)
  expect((await request.post('/api/save', { headers, data: {} })).status()).toBe(401)
  expect((await request.post('/api/contact', { headers, data: { website: 'spam' } })).status()).toBe(400)
  expect((await request.post('/api/login', { headers, data: { password: 'wrong' } })).status()).toBe(401)
  expect(
    (
      await request.post('/api/login', {
        headers: { ...headers, origin: 'https://example.org' },
        data: { password },
      })
    ).status()
  ).toBe(403)
})
test('a private draft and PDF only become accessible upon publication', async ({
  request,
  playwright,
}) => {
  const publicAPI = await playwright.request.newContext({ baseURL: headers.origin })
  const sign = await request.post('/api/login', { headers, data: { password } })
  expect(sign.ok()).toBeTruthy()
  const pdf = await (await request.get('/api/cv')).body()
  expect(pdf.subarray(0, 4).toString()).toBe('%PDF')
  const upload = await request.post('/api/upload', {
    headers: { ...headers, 'x-name': 'example.pdf' },
    data: pdf,
  })
  expect(upload.ok()).toBeTruthy()
  const file = (await upload.json()).id
  const path = '/api/media/' + file,
    slug = 'test-only-proof'
  const record = {
    ...blank,
    title: 'Automation proof',
    summary: 'Private record test',
    status: 'Planned',
    room: 'certifications',
    kind: 'Certification',
    media: [file],
    slug,
  }
  const id = (await (await request.post('/api/save', { headers, data: record })).json()).id
  expect(id).toBeTruthy()
  expect((await publicAPI.get(path)).status()).toBe(404)
  expect(await (await publicAPI.get('/profile')).text()).not.toContain(record.title)
  expect(
    (await request.post('/api/save', { headers, data: { ...record, id, published: true } })).ok()
  ).toBeTruthy()
  expect(await (await publicAPI.get('/certifications')).text()).toContain(record.title)
  expect((await publicAPI.get(path)).headers()['content-type']).toBe('application/pdf')
  expect((await request.post('/api/delete', { headers, data: { type: 'entry', id } })).ok()).toBeTruthy()
  expect((await publicAPI.get(path)).status()).toBe(404)
  await request.post('/api/delete', { headers, data: { type: 'file', id: file } })
  await request.post('/api/logout', { headers, data: {} })
  expect((await request.get('/api/admin')).status()).toBe(401)
  await publicAPI.dispose()
})
test('the owner can edit, preview, publish and delete an exhibit', async ({ page }) => {
  await page.goto('/admin')
  await page.getByLabel('Password').fill(password!)
  await page.getByText('Sign in', { exact: true }).click()
  await page.getByText('New exhibit').click()
  await page.getByLabel('Title', { exact: true }).fill('Owner lab sample')
  await page.getByLabel('Summary', { exact: true }).fill('Example made for the automated test')
  await page.getByText('Preview', { exact: true }).click()
  await expect(page.locator('dialog')).toContainText('Owner lab sample')
  await page.keyboard.press('Escape')
  await page.getByLabel('Published', { exact: true }).check()
  await page.getByText('Save and publish').click()
  await expect(page.getByText('Owner lab sample')).toBeVisible()
  expect(await (await page.request.get('/projects/owner-lab-sample')).text()).toContain(
    'Example made for the automated test'
  )
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByLabel('Delete Owner lab sample').click()
  await expect(page.getByText('Owner lab sample')).toHaveCount(0)
})
test('recruiter mode works without WebGL and enquiries are private', async ({ page, request }) => {
  await page.goto('/profile')
  await expect(page.locator('h1')).toHaveText('Little Panwar')
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByLabel('Full name').fill('QA Visitor')
  await page.getByLabel('Email', { exact: true }).fill('qa@example.org')
  await page.getByRole('combobox', { name: 'Enquiry' }).selectOption('Meeting')
  await page.getByLabel('Message', { exact: true }).fill('Meeting request from the test suite')
  await page.getByText('Send enquiry', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Thank you')
  await request.post('/api/login', { headers, data: { password } })
  const inbox = await (await request.get('/api/admin')).json()
  expect(inbox.messages[0].topic).toBe('Meeting')
  expect(await (await page.request.get('/profile')).text()).not.toContain('QA Visitor')
})
test('CRM handoff and risk simulation are interactive', async ({ page }) => {
  await page.goto('/projects/workspace-crm')
  await page.getByText('Classify enquiry').click()
  await page.locator('select').selectOption('Sales')
  await page.getByText('Confirm category').click()
  await page.locator('select').selectOption('Riya')
  await page.getByText('Create callback').click()
  await expect(page.locator('.success')).toContainText('Riya owns the sales enquiry')
  await page.goto('/profile/grc/risk-assessment')
  await page.getByLabel('Likelihood 1, impact 1').click()
  await expect(page.locator('.demo')).toContainText('Low risk')
})
test('mobile menu, FAQ, entrance and map', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await page.goto(headers.origin)
  await expect(page.locator('.still')).toBeVisible()
  await page.getByRole('button', { name: 'Menu' }).tap()
  await page.getByText('Search the guide').tap()
  await page.getByLabel('Ask the guide').fill('CRM')
  await expect(page.locator('.result').first()).toContainText('Workspace CRM')
  await page.getByLabel('Close', { exact: true }).tap()
  await page.locator('.maplink').tap()
  await expect(page.locator('dialog .linkRow')).toHaveCount(9)
  await page.locator('.linkRow').filter({ hasText: 'Project Laboratory' }).tap()
  await expect(page.locator('.stick')).toBeVisible()
  await page.getByText('View exhibits', { exact: true }).tap()
  await expect(page.locator('dialog')).toContainText('Workspace CRM')
  await page.close()
})
test('browser without WebGL offers a direct profile link', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
      return args[0] === 'webgl2' ? null : Reflect.apply(get, this, args)
    } as typeof get
  })
  await page.goto('/universe')
  await expect(page.locator('dialog')).toContainText('Explore in profile mode')
  await page.locator('dialog').getByText('Quick profile').click()
  await expect(page.locator('h1')).toHaveText('Little Panwar')
})
test('enter, skip, walk through doors, drag the camera and teleport to each room', async ({ page }) => {
  test.setTimeout(165000)
  await page.setViewportSize({ width: 760, height: 514 })
  await page.goto('/')
  await page.getByText('Enter universe').click()
  await page.getByText('Skip intro').click()
  await expect(page.locator('.hud')).toContainText('Central Atrium')
  await page.keyboard.down('s')
  await expect(page).toHaveURL(/journey$/, { timeout: 35000 })
  await page.keyboard.up('s')
  await page.keyboard.down('w')
  await expect(page).toHaveURL(/universe$/, { timeout: 35000 })
  await page.keyboard.up('w')
  const before = await page.locator('.world canvas').screenshot()
  await page.mouse.move(220, 220)
  await page.mouse.down()
  await page.mouse.move(520, 290, { steps: 3 })
  await page.mouse.up()
  await page.waitForTimeout(500)
  expect((await page.locator('.world canvas').screenshot()).equals(before)).toBeFalsy()
  for (const key of roomKeys) {
    await page.keyboard.press('m')
    await page.locator('dialog .diagram button').nth(roomKeys.indexOf(key)).click()
    await expect(page).toHaveURL(new RegExp('/' + key + '$'))
    await expect(page.locator('.hud')).toBeVisible()
    if (key === 'projects') {
      await page.locator('.world canvas').click({ position: { x: 150, y: 230 } })
      await expect(page.locator('dialog')).toContainText('Workspace CRM')
      await page.keyboard.press('Escape')
    }
  }
  await page.keyboard.press('m')
  await expect(page.locator('dialog')).toContainText('8 / 8 rooms visited')
})
