const { test, expect } = require('@playwright/test');

const ADMIN_EMAIL = 'admin@ferraotools.com';
const ADMIN_SENHA = 'admin123';
const TS = Date.now();
const PRODUTO_NOME = `Produto Teste ${TS}`;
const PRODUTO_EDITADO = `Produto Editado ${TS}`;

async function loginAdmin(page) {
  await page.goto('/admin');
  await page.fill('#admin-email', ADMIN_EMAIL);
  await page.fill('#admin-senha', ADMIN_SENHA);
  await page.locator('button').filter({ hasText: 'Entrar' }).click();
  // Aguarda o painel carregar verificando que a sidebar aparece
  await expect(page.locator('.sidebar')).toBeVisible({ timeout: 10000 });
}

test.describe('CRUD 1 - Produtos (Admin)', () => {

  test('LISTAR - deve exibir produtos na tabela', async ({ page }) => {
    await loginAdmin(page);
    await page.locator('.nav-item', { hasText: 'Produtos' }).click();
    await expect(page.locator('#tabela-produtos-body')).toBeVisible();
    const linhas = page.locator('#tabela-produtos-body tr');
    await expect(linhas.first()).toBeVisible({ timeout: 8000 });
    expect(await linhas.count()).toBeGreaterThanOrEqual(1);
  });

  test('CADASTRAR SUCESSO - criar novo produto', async ({ page }) => {
    await loginAdmin(page);
    await page.locator('.nav-item', { hasText: 'Produtos' }).click();

    await page.locator('button', { hasText: 'Novo Produto' }).click();
    await expect(page.locator('#prod-nome')).toBeVisible();

    await page.fill('#prod-nome', PRODUTO_NOME);
    await page.fill('#prod-marca', 'Marca Teste');
    await page.fill('#prod-preco', '99.90');
    await page.selectOption('#prod-categoria', 'martelos');
    await page.locator('button', { hasText: 'Salvar' }).click();

    await expect(page.locator('#tabela-produtos-body')).toContainText(PRODUTO_NOME, { timeout: 8000 });
  });

  test('CADASTRAR FALHA - bloquear produto sem dados obrigatorios', async ({ page }) => {
    await loginAdmin(page);
    await page.locator('.nav-item', { hasText: 'Produtos' }).click();
    await page.locator('button', { hasText: 'Novo Produto' }).click();
    await expect(page.locator('#prod-nome')).toBeVisible();

    // Tenta salvar sem preencher nada
    await page.locator('button', { hasText: 'Salvar' }).click();
    await expect(page.locator('#produto-erro')).toBeVisible({ timeout: 5000 });
  });

  test('EDITAR SUCESSO - editar o produto criado', async ({ page }) => {
    await loginAdmin(page);
    await page.locator('.nav-item', { hasText: 'Produtos' }).click();
    await expect(page.locator('#tabela-produtos-body')).toContainText(PRODUTO_NOME, { timeout: 8000 });

    // Clica em Editar na linha correta
    await page.locator('#tabela-produtos-body tr', { hasText: PRODUTO_NOME })
      .locator('button', { hasText: 'Editar' }).click();

    await page.fill('#prod-nome', PRODUTO_EDITADO);
    await page.locator('button', { hasText: 'Salvar' }).click();

    await expect(page.locator('#tabela-produtos-body')).toContainText(PRODUTO_EDITADO, { timeout: 8000 });
  });

  test('EXCLUIR SUCESSO - excluir o produto editado', async ({ page }) => {
    await loginAdmin(page);
    await page.locator('.nav-item', { hasText: 'Produtos' }).click();
    await expect(page.locator('#tabela-produtos-body')).toContainText(PRODUTO_EDITADO, { timeout: 8000 });

    // Aceita o dialogo de confirmacao
    page.on('dialog', dialog => dialog.accept());

    await page.locator('#tabela-produtos-body tr', { hasText: PRODUTO_EDITADO })
      .locator('button', { hasText: 'Excluir' }).click();

    await expect(page.locator('#tabela-produtos-body')).not.toContainText(PRODUTO_EDITADO, { timeout: 8000 });
  });

});
