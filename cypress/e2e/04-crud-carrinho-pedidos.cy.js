// ========================================================
// Testes E2E: CRUD 2 — Carrinho e Pedidos
// Fluxo completo: adicionar ao carrinho, listar, finalizar
// pedido e verificar no painel admin
// Cobre casos de sucesso e falha (rubrica Tech Forge)
// ========================================================

const URL = 'https://meuapp.local';
const URL_ADMIN = 'https://meuapp.local/admin';
const ADMIN_EMAIL = 'admin@ferraotools.com';
const ADMIN_SENHA = 'admin123';
const EMAIL_CLIENTE = `cliente_${Date.now()}@teste.com`;
const SENHA_CLIENTE = 'Senha@123';

describe('CRUD 2 — Carrinho e Pedidos', () => {

  before(() => {
    // Cria uma conta de cliente para os testes
    cy.clearLocalStorage();
    cy.visit(URL);

    cy.contains('Minha Conta').click();
    cy.contains('Cadastre-se').click();

    cy.get('#campo-nome').type('Cliente Teste');
    cy.get('#input-email').type(EMAIL_CLIENTE);
    cy.get('#input-senha').type(SENHA_CLIENTE);
    cy.contains('button', 'Confirmar').click();

    // Aguarda login apos cadastro
    cy.contains('Cliente', { matchCase: false }).should('be.visible');
  });

  beforeEach(() => {
    cy.visit(URL);
  });

  it('ADICIONAR SUCESSO — deve adicionar produto ao carrinho', () => {
    // Clica no primeiro botao de adicionar ao carrinho
    cy.get('.btn-cart').first().click();

    // O badge do carrinho deve aumentar para 1
    cy.get('.cart-badge').should('not.have.text', '0');
  });

  it('LISTAR — deve exibir os itens no carrinho', () => {
    // Adiciona um produto primeiro
    cy.get('.btn-cart').first().click();

    // Abre o carrinho
    cy.get('#link-carrinho').click();

    // O modal do carrinho deve estar visivel com pelo menos 1 item
    cy.get('#modal-carrinho').should('be.visible');
    cy.get('#lista-carrinho').children().should('have.length.at.least', 1);
  });

  it('ADICIONAR FALHA — deve pedir login ao tentar adicionar sem estar logado', () => {
    // Desloga primeiro
    cy.clearLocalStorage();
    cy.visit(URL);

    // Tenta adicionar ao carrinho sem estar logado
    cy.get('.btn-cart').first().click();

    // O modal de login deve abrir
    cy.get('#modal-conta').should('be.visible');
    cy.get('#modal-titulo').should('contain.text', 'Entrar');
  });

  it('FINALIZAR SUCESSO — deve completar o checkout com endereco e pagamento', () => {
    // Garante que esta logado
    cy.window().then((win) => {
      if (!win.localStorage.getItem('token')) {
        cy.contains('Minha Conta').click();
        cy.get('#input-email').type(EMAIL_CLIENTE);
        cy.get('#input-senha').type(SENHA_CLIENTE);
        cy.contains('button', 'Confirmar').click();
      }
    });

    // Adiciona um produto
    cy.get('.btn-cart').first().click();

    // Abre o carrinho e vai para o checkout
    cy.get('#link-carrinho').click();
    cy.get('#modal-carrinho').should('be.visible');
    cy.contains('button', 'Finalizar').click();

    // Preenche o CEP (usa um CEP valido de SP)
    cy.get('#chk-cep').type('01310100');

    // Aguarda o preenchimento automatico do endereco
    cy.get('#chk-rua', { timeout: 8000 }).should('not.have.value', '');

    // Preenche o numero
    cy.get('#chk-numero').type('100');

    // Seleciona forma de pagamento
    cy.get('#chk-pagamento').select('pix');

    // Finaliza o pedido
    cy.contains('button', 'Confirmar Pedido').click();

    // Verifica confirmacao de pedido realizado
    cy.contains('Pedido realizado', { matchCase: false }).should('be.visible');
  });

  it('LISTAR NO ADMIN — o pedido deve aparecer no painel admin', () => {
    // Acessa o painel admin
    cy.visit(URL_ADMIN);
    cy.get('#admin-email').type(ADMIN_EMAIL);
    cy.get('#admin-senha').type(ADMIN_SENHA);
    cy.contains('button', 'Entrar').click();

    // Vai para a aba de pedidos
    cy.contains('Pedidos').click();

    // A tabela de pedidos deve ter pelo menos 1 registro
    cy.get('#tabela-pedidos-body tr').should('have.length.at.least', 1);

    // O status do pedido deve aparecer como "pago"
    cy.get('.badge-status').first().should('contain.text', 'pago');
  });

  it('FINALIZAR FALHA — deve bloquear checkout sem endereco preenchido', () => {
    // Garante que esta logado
    cy.window().then((win) => {
      if (!win.localStorage.getItem('token')) {
        cy.contains('Minha Conta').click();
        cy.get('#input-email').type(EMAIL_CLIENTE);
        cy.get('#input-senha').type(SENHA_CLIENTE);
        cy.contains('button', 'Confirmar').click();
      }
    });

    // Adiciona produto e abre o checkout
    cy.get('.btn-cart').first().click();
    cy.get('#link-carrinho').click();
    cy.contains('button', 'Finalizar').click();

    // Tenta confirmar sem preencher o endereco
    cy.contains('button', 'Confirmar Pedido').click();

    // Deve mostrar mensagem de erro
    cy.get('#checkout-erro').should('be.visible');
    cy.get('#checkout-erro').should('contain.text', 'endereco');
  });

});
