import { test, expect } from '@playwright/test'
import { blank } from '../lib/model'
const headers = { origin: 'http://127.0.0.1:3100', 'x-lv': '1' }
const password = process.env.LV_TEST_PASSWORD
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
test('the owner can edit, preview, publish and delete an entry', async ({ page }) => {
  await page.goto('/admin')
  await page.getByLabel('Password').fill(password!)
  await page.getByText('Sign in', { exact: true }).click()
  await page.getByText('New entry').click()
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
test('animated greeting, portraits, replay, and downloadable CV', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/')
  await expect(page.locator('.introCover')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Little Panwar', level: 1 })).toBeVisible()
  await expect(page.locator('.figure img')).toHaveJSProperty('complete', true)
  expect(
    await page.locator('.figure img').evaluate((im: HTMLImageElement) => im.naturalWidth)
  ).toBeGreaterThan(500)
  await page.getByRole('link', { name: 'About', exact: true }).click()
  await expect(page.locator('#about')).toBeInViewport()
  await expect(page.locator('.print img')).toHaveJSProperty('complete', true)
  await page.getByText('Replay intro').click()
  await expect(page.locator('.introCard')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.introCover')).toHaveCount(0)
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download CV' }).click()
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/i)
  expect(errors).toEqual([])
})
test('homepage sections, expandable experience, CRM and older links', async ({ page }) => {
  await page.goto('/#home')
  await expect(page.locator('.opening')).toHaveCount(0)
  await page.getByRole('link', { name: 'Experience', exact: true }).click()
  const trustee = page.getByRole('button', { name: /Student Trustee/ })
  await trustee.click()
  await expect(trustee).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.expanded .careerBody')).toContainText('oversight')
  await page.getByRole('link', { name: 'Work', exact: true }).click()
  await expect(page.locator('.project')).toBeInViewport()
  await page.locator('.project').click()
  await expect(page).toHaveURL(/projects\/workspace-crm$/)
  await expect(page.getByText('Classify enquiry')).toBeVisible()
  await page.goto('/universe')
  await expect(page).toHaveURL(headers.origin + '/')
  await expect(page.locator('canvas')).toHaveCount(0)
})
test('mobile navigation, search, preferences and reduced motion', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await page.goto(headers.origin)
  await expect(page.locator('.still')).toBeVisible()
  await expect(page.locator('.introCover')).toHaveCount(0)
  await expect(page.locator('.heroText a')).toBeInViewport()
  await page.getByRole('button', { name: 'Menu' }).tap()
  await page.locator('.navLinks').getByText('Work', { exact: true }).tap()
  await expect(page.locator('#projects')).toBeInViewport()
  await page.locator('.mast').getByText('Let’s talk').tap()
  await expect(page.locator('#contact')).toBeInViewport()
  await page.getByRole('button', { name: 'Search', exact: true }).tap()
  await page.getByLabel('Ask the guide').fill('CRM')
  await expect(page.locator('.result').first()).toContainText('Workspace CRM')
  await page.getByLabel('Close', { exact: true }).tap()
  await page.getByText('Preferences', { exact: true }).tap()
  await page.locator('dialog select').selectOption('off')
  await page.getByLabel('Close', { exact: true }).tap()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(headers.origin)
  await expect(page.locator('.still')).toBeVisible()
  await page.close()
})
test('headline and contact actions fit the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const [width, height] of [
    [320, 600],
    [375, 667],
    [390, 844],
    [430, 930],
    [580, 840],
    [650, 780],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(() => document.fonts.status === 'loaded')
    await page.evaluate(
      () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
    )
    const fits = await page.evaluate(() => {
      const targets = ['.typeframe h1', '.heroText a', '.headerEnd .pill', '.sticker']
      return targets.filter((selector) => {
        const r = document.querySelector(selector)!.getBoundingClientRect()
        return r.x < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1
      })
    })
    expect(fits, 'Bounds at width ' + width).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
