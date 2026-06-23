// ========================================================
// Testes E2E: CRUD 1 — Produtos (Painel Admin)
// Fluxo completo: cadastrar, listar, editar e excluir
// Cobre casos de sucesso e falha (rubrica Tech Forge)
// ========================================================

const URL_ADMIN = 'https://meuapp.local/admin';
const ADMIN_EMAIL = 'admin@ferraotools.com';
const ADMIN_SENHA = 'admin123';

// Dados do produto de teste
const PRODUTO_NOME = `Produto Teste ${Date.now()}`;
const PRODUTO_MARCA = 'Marca Teste';
const PRODUTO_PRECO = '99.90';
const PRODUTO_NOME_EDITADO = `Produto Editado ${Date.now()}`;

describe('CRUD 1 — Produtos (Admin)', () => {

  before(() => {
    // Faz login no admin uma vez antes de todos os testes
    cy.clearLocalStorage();
    cy.visit(URL_ADMIN);

    cy.get('#admin-email').type(ADMIN_EMAIL);
    cy.get('#admin-senha').type(ADMIN_SENHA);
    cy.contains('button', 'Entrar').click();

    // Aguarda o painel carregar
    cy.contains('Visao Geral', { matchCase: false }).should('be.visible');
  });

  it('LISTAR — deve exibir a lista de produtos no painel', () => {
    cy.contains('Produtos').click();

    // A tabela de produtos deve estar visivel
    cy.get('#tabela-produtos-body').should('be.visible');

    // Deve ter pelo menos um produto (os do schema inicial)
    cy.get('#tabela-produtos-body tr').should('have.length.at.least', 1);
  });

  it('CADASTRAR SUCESSO — deve criar um novo produto', () => {
    cy.contains('Produtos').click();

    // Abre o modal de novo produto
    cy.contains('Novo Produto').click();

    // Preenche o formulario
    cy.get('#prod-nome').type(PRODUTO_NOME);
    cy.get('#prod-marca').type(PRODUTO_MARCA);
    cy.get('#prod-preco').type(PRODUTO_PRECO);
    cy.get('#prod-categoria').select('martelos');
    cy.get('#prod-estrelas').clear().type('4.5');
    cy.get('#prod-avaliacoes').clear().type('10');

    cy.contains('button', 'Salvar').click();

    // Verifica que o produto aparece na lista
    cy.get('#tabela-produtos-body').should('contain.text', PRODUTO_NOME);
  });

  it('CADASTRAR FALHA — deve bloquear produto sem nome ou preco', () => {
    cy.contains('Produtos').click();
    cy.contains('Novo Produto').click();

    // Tenta salvar sem preencher nada
    cy.contains('button', 'Salvar').click();

    // O modal deve continuar aberto mostrando erro
    cy.get('#produto-erro').should('be.visible');
  });

  it('EDITAR SUCESSO — deve editar o produto criado', () => {
    cy.contains('Produtos').click();

    // Encontra o produto pelo nome e clica em Editar
    cy.get('#tabela-produtos-body')
      .contains('tr', PRODUTO_NOME)
      .contains('button', 'Editar')
      .click();

    // Limpa o nome e digita o novo
    cy.get('#prod-nome').clear().type(PRODUTO_NOME_EDITADO);

    cy.contains('button', 'Salvar').click();

    // Verifica que o nome editado aparece na lista
    cy.get('#tabela-produtos-body').should('contain.text', PRODUTO_NOME_EDITADO);
  });

  it('EXCLUIR SUCESSO — deve excluir o produto editado', () => {
    cy.contains('Produtos').click();

    // Guarda o numero de linhas antes de excluir
    cy.get('#tabela-produtos-body tr').its('length').then((qtdAntes) => {

      // Encontra o produto e clica em Excluir
      cy.get('#tabela-produtos-body')
        .contains('tr', PRODUTO_NOME_EDITADO)
        .contains('button', 'Excluir')
        .click();

      // Confirma o dialogo de exclusao
      cy.on('window:confirm', () => true);

      // Verifica que a lista diminuiu em 1
      cy.get('#tabela-produtos-body tr').should('have.length', qtdAntes - 1);

      // Verifica que o produto nao esta mais na lista
      cy.get('#tabela-produtos-body').should('not.contain.text', PRODUTO_NOME_EDITADO);
    });
  });

});
