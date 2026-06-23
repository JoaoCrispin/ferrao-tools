const { test, expect } = require('@playwright/test');

const ADMIN_EMAIL = 'admin@ferraotools.com';
const ADMIN_SENHA = 'admin123';

test.describe('Login', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('SUCESSO - login com credenciais corretas', async ({ page }) => {
    // Abre modal de login clicando no link "Minha Conta"
    await page.locator('.header-actions a').first().click();
    await expect(page.locator('#modal-conta')).toBeVisible();

    await page.fill('#input-email', ADMIN_EMAIL);
    await page.fill('#input-senha', ADMIN_SENHA);
    await page.locator('#modal-conta button').click();

    // Verifica que o token foi salvo (confirmacao de login)
    await page.waitForFunction(() => localStorage.getItem('token') !== null, { timeout: 8000 });
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
  });

  test('FALHA - erro com senha incorreta', async ({ page }) => {
    await page.locator('.header-actions a').first().click();
    await expect(page.locator('#modal-conta')).toBeVisible();

    await page.fill('#input-email', ADMIN_EMAIL);
    await page.fill('#input-senha', 'senha_errada_123');
    await page.locator('#modal-conta button').click();

    await expect(page.locator('#modal-erro')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#modal-erro')).toContainText('incorretos');
  });

  test('FALHA - erro com email inexistente', async ({ page }) => {
    await page.locator('.header-actions a').first().click();
    await expect(page.locator('#modal-conta')).toBeVisible();

    await page.fill('#input-email', 'naoexiste@teste.com');
    await page.fill('#input-senha', 'qualquer');
    await page.locator('#modal-conta button').click();

    await expect(page.locator('#modal-erro')).toBeVisible({ timeout: 8000 });
  });

});
