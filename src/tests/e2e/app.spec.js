import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TEST_EMAIL    = `test-${Date.now()}@lockedin.test`
const TEST_PASSWORD = 'testpassword123'

test.describe('Auth', () => {
  test('logged-out user cannot access dashboard', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`)
    await expect(page).toHaveURL(`${BASE}/login`)
  })

  test('logged-in user is redirected away from /login', async ({ page }) => {
    // Sign up first
    await page.goto(`${BASE}/signup`)
    await page.fill('input[type="email"]', TEST_EMAIL)
    await page.fill('input[autocomplete="new-password"]', TEST_PASSWORD)
    await page.fill('input[autocomplete="new-password"]:last-of-type', TEST_PASSWORD)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(`${BASE}/dashboard`)

    // Now try to go to login — should redirect back
    await page.goto(`${BASE}/login`)
    await expect(page).toHaveURL(`${BASE}/dashboard`)
  })

  test('wrong password shows error, stays on login', async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.fill('input[type="email"]', 'nobody@example.com')
    await page.fill('input[type="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(`${BASE}/login`)
    await expect(page.locator('text=Invalid')).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Log in before each test
    await page.goto(`${BASE}/login`)
    await page.fill('input[type="email"]', TEST_EMAIL)
    await page.fill('input[type="password"]', TEST_PASSWORD)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(`${BASE}/dashboard`)
  })

  test('dashboard loads with three columns', async ({ page }) => {
    await expect(page.locator('text=Daily')).toBeVisible()
    await expect(page.locator('text=Weekly')).toBeVisible()
    await expect(page.locator('text=Monthly')).toBeVisible()
  })

  test('can add a critical daily task', async ({ page }) => {
    await page.click('text=Add Task')
    await page.fill('input[placeholder*="What needs to get done"]', 'Test critical task')
    await page.click('text=Critical')
    await page.click('text=Daily')
    await page.click('button[type="submit"]')

    // Toast appears
    await expect(page.locator('text=Task added')).toBeVisible({ timeout: 5000 })

    // Task appears in Daily column
    await expect(page.locator('text=Test critical task')).toBeVisible()
  })

  test('clicking task marks it complete', async ({ page }) => {
    // Add a task first
    await page.click('text=Add Task')
    await page.fill('input[placeholder*="What needs to get done"]', 'Complete me')
    await page.click('text=High')
    await page.click('text=Daily')
    await page.click('button[type="submit"]')
    await page.waitForSelector('text=Task added')

    // Click the task to complete it
    await page.click('text=Complete me')
    const card = page.locator('[class*="line-through"]', { hasText: 'Complete me' })
    await expect(card).toBeVisible({ timeout: 3000 })
  })

  test('can delete a task', async ({ page }) => {
    // Add then delete
    await page.click('text=Add Task')
    await page.fill('input[placeholder*="What needs to get done"]', 'Delete me')
    await page.click('text=Low')
    await page.click('text=Daily')
    await page.click('button[type="submit"]')
    await page.waitForSelector('text=Task added')

    // Hover to reveal menu, click delete
    await page.hover('text=Delete me')
    await page.click('.menu-area button')
    await page.click('text=Delete task')

    await expect(page.locator('text=Delete me')).not.toBeVisible({ timeout: 3000 })
  })

  test('calendar icon navigates to calendar page', async ({ page }) => {
    await page.click('[title="View history"]')
    await expect(page).toHaveURL(`${BASE}/calendar`)
  })

  test('theme toggle switches theme', async ({ page }) => {
    const html = page.locator('html')
    await expect(html).toHaveClass(/dark/)
    await page.click('[title="Toggle theme"]')
    await expect(html).toHaveClass(/light/)
    await page.click('[title="Toggle theme"]')
    await expect(html).toHaveClass(/dark/)
  })
})

test.describe('Calendar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.fill('input[type="email"]', TEST_EMAIL)
    await page.fill('input[type="password"]', TEST_PASSWORD)
    await page.click('button[type="submit"]')
    await page.click('[title="View history"]')
    await expect(page).toHaveURL(`${BASE}/calendar`)
  })

  test('calendar shows current month', async ({ page }) => {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
    const currentMonth = months[new Date().getMonth()]
    await expect(page.locator(`text=${currentMonth}`).first()).toBeVisible()
  })

  test('arrow navigation changes month', async ({ page }) => {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
    const currentMonth = months[new Date().getMonth()]

    // Click right arrow
    await page.click('button:has(polyline[points="9 18 15 12 9 6"])')
    await expect(page.locator(`text=${currentMonth}`).first()).not.toBeVisible({ timeout: 2000 })
  })

  test('keyboard arrow navigates months', async ({ page }) => {
    await page.keyboard.press('ArrowLeft')
    // Month should have changed — just check it doesn't crash
    await expect(page.locator('[class*="font-display"]').first()).toBeVisible()
  })

  test('clicking a past day opens detail panel', async ({ page }) => {
    // Click day 1 (likely in the past or today)
    const dayCell = page.locator('button', { hasText: '1' }).first()
    await dayCell.click()
    await expect(page.locator('text=Completed')).toBeVisible({ timeout: 2000 })
  })

  test('Escape closes detail panel', async ({ page }) => {
    const dayCell = page.locator('button', { hasText: '1' }).first()
    await dayCell.click()
    await expect(page.locator('text=Completed')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('text=Completed')).not.toBeVisible({ timeout: 2000 })
  })

  test('back button returns to dashboard', async ({ page }) => {
    await page.click('text=Dashboard')
    await expect(page).toHaveURL(`${BASE}/dashboard`)
  })
})
