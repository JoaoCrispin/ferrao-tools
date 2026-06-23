const { test, expect } = require('@playwright/test');

const ADMIN_EMAIL = 'admin@ferraotools.com';
const ADMIN_SENHA = 'admin123';
const EMAIL_CLIENTE = `cliente_${Date.now()}@teste.com`;
const SENHA_CLIENTE = 'Senha123';

async function criarContaELogar(page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('.header-actions a').first().click();
  await page.locator('#modal-conta a').click();
  await expect(page.locator('#input-nome')).toBeVisible({ timeout: 5000 });
  await page.fill('#input-nome', 'Cliente Teste');
  await page.fill('#input-email', EMAIL_CLIENTE);
  await page.fill('#input-senha', SENHA_CLIENTE);
  await page.locator('#modal-conta button').click();
  await page.waitForFunction(() => localStorage.getItem('token') !== null, { timeout: 8000 });
}

async function logarCliente(page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('.header-actions a').first().click();
  await page.fill('#input-email', EMAIL_CLIENTE);
  await page.fill('#input-senha', SENHA_CLIENTE);
  await page.locator('#modal-conta button').click();
  await page.waitForFunction(() => localStorage.getItem('token') !== null, { timeout: 8000 });
}

test.describe('CRUD 2 - Carrinho e Pedidos', () => {

  test('ADICIONAR SUCESSO - adicionar produto ao carrinho logado', async ({ page }) => {
    await criarContaELogar(page);
    await expect(page.locator('.btn-cart').first()).toBeVisible({ timeout: 10000 });
    await page.locator('.btn-cart').first().click();
    await expect(page.locator('.cart-badge')).not.toHaveText('0', { timeout: 8000 });
  });

  test('LISTAR - ver itens no carrinho', async ({ page }) => {
    await logarCliente(page);
    await expect(page.locator('.btn-cart').first()).toBeVisible({ timeout: 10000 });
    await page.locator('.btn-cart').first().click();
    await page.locator('#link-carrinho').click();
    await expect(page.locator('#modal-carrinho')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#carrinho-itens-lista')).not.toBeEmpty({ timeout: 8000 });
  });

  test('ADICIONAR FALHA - pedir login ao adicionar sem estar logado', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.locator('.btn-cart').first()).toBeVisible({ timeout: 10000 });
    await page.locator('.btn-cart').first().click();
    await expect(page.locator('#modal-conta')).toBeVisible({ timeout: 5000 });
  });

  test('FINALIZAR SUCESSO - checkout completo com CEP', async ({ page }) => {
    await logarCliente(page);
    await expect(page.locator('.btn-cart').first()).toBeVisible({ timeout: 10000 });
    await page.locator('.btn-cart').first().click();
    await page.locator('#link-carrinho').click();
    await expect(page.locator('#modal-carrinho')).toBeVisible();
    await page.locator('button', { hasText: 'Finalizar' }).click();
    await expect(page.locator('#modal-checkout')).toBeVisible();

    await page.fill('#chk-cep', '01310100');
    await expect(page.locator('#chk-rua')).not.toHaveValue('', { timeout: 10000 });

    await page.fill('#chk-numero', '100');
    await page.selectOption('#chk-pagamento', 'pix');
    await page.locator('button', { hasText: 'Confirmar Pedido' }).click();
    await expect(page.locator('#modal-sucesso')).toBeVisible({ timeout: 10000 });
  });

  test('FINALIZAR FALHA - bloquear checkout sem endereco', async ({ page }) => {
    await logarCliente(page);
    await expect(page.locator('.btn-cart').first()).toBeVisible({ timeout: 10000 });
    await page.locator('.btn-cart').first().click();
    await page.locator('#link-carrinho').click();
    await page.locator('button', { hasText: 'Finalizar' }).click();
    await expect(page.locator('#modal-checkout')).toBeVisible();
    await page.locator('button', { hasText: 'Confirmar Pedido' }).click();
    await expect(page.locator('#checkout-erro')).toBeVisible({ timeout: 5000 });
  });

  test('LISTAR NO ADMIN - pedido aparece no painel admin', async ({ page }) => {
    await page.goto('/admin');
    await page.fill('#admin-email', ADMIN_EMAIL);
    await page.fill('#admin-senha', ADMIN_SENHA);
    await page.locator('button', { hasText: 'Entrar' }).click();
    await expect(page.locator('.sidebar')).toBeVisible({ timeout: 10000 });
    await page.locator('.nav-item', { hasText: 'Pedidos' }).click();
    const linhas = page.locator('#tabela-pedidos-body tr');
    await expect(linhas.first()).toBeVisible({ timeout: 8000 });
    expect(await linhas.count()).toBeGreaterThanOrEqual(1);
  });

});
