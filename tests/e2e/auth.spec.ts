import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should display home page', async ({ page }) => {
    await page.goto('/')
    
    await expect(page).toHaveTitle(/Cabinet Dentaire/)
    await expect(page.locator('h1')).toContainText('Cabinet Dentaire')
    await expect(page.locator('text=Prendre RDV')).toBeVisible()
  })

  test('should navigate to sign in page', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Connexion')
    
    await expect(page).toHaveURL('/auth/signin')
    await expect(page.locator('h2')).toContainText('Connexion')
  })

  test('should show validation errors on empty form', async ({ page }) => {
    await page.goto('/auth/signin')
    await page.click('button[type="submit"]')
    
    await expect(page.locator('text=Email invalide')).toBeVisible()
    await expect(page.locator('text=Mot de passe requis')).toBeVisible()
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/auth/signin')
    await page.fill('input[name="email"]', 'invalid@test.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    
    // Wait for error message
    await expect(page.locator('text=Email ou mot de passe incorrect')).toBeVisible()
  })

  test('should navigate to patient portal', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Portail Patient')
    
    await expect(page).toHaveURL('/patient/portal')
  })
})

test.describe('Patient Portal', () => {
  test('should redirect to sign in when not authenticated', async ({ page }) => {
    await page.goto('/patient/portal')
    
    await expect(page).toHaveURL('/auth/signin')
  })

  // Note: For authenticated tests, you would need to set up test users
  // and use authentication helpers in Playwright
})

test.describe('Dashboard Access', () => {
  test('should redirect to sign in when accessing dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    
    await expect(page).toHaveURL('/auth/signin')
  })
})
