const { test, expect } = require('@playwright/test');

const EMAIL_NOVO = `teste_${Date.now()}@ferraotools.com`;
const SENHA = 'Senha123';

test.describe('Cadastro de Usuario', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('SUCESSO - criar conta com dados validos', async ({ page }) => {
    await page.locator('.header-actions a').first().click();
    await expect(page.locator('#modal-conta')).toBeVisible();
    await page.locator('#modal-conta a').click(); // Cadastre-se

    await expect(page.locator('#input-nome')).toBeVisible({ timeout: 5000 });
    await page.fill('#input-nome', 'Usuario Teste');
    await page.fill('#input-email', EMAIL_NOVO);
    await page.fill('#input-senha', SENHA);
    await page.locator('#modal-conta button').click();

    await page.waitForFunction(() => localStorage.getItem('token') !== null, { timeout: 8000 });
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
  });

  test('FALHA - bloquear cadastro com email ja existente', async ({ page }) => {
    await page.locator('.header-actions a').first().click();
    await page.locator('#modal-conta a').click();

    await expect(page.locator('#input-nome')).toBeVisible({ timeout: 5000 });
    await page.fill('#input-nome', 'Duplicado');
    await page.fill('#input-email', 'admin@ferraotools.com');
    await page.fill('#input-senha', SENHA);
    await page.locator('#modal-conta button').click();

    await expect(page.locator('#modal-erro')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#modal-erro')).toContainText('cadastrado');
  });

  test('FALHA - bloquear cadastro com campos vazios', async ({ page }) => {
    await page.locator('.header-actions a').first().click();
    await page.locator('#modal-conta a').click();

    await expect(page.locator('#input-nome')).toBeVisible({ timeout: 5000 });
    await page.locator('#modal-conta button').click();

    // Modal deve continuar aberto
    await expect(page.locator('#modal-conta')).toBeVisible();
  });

});
