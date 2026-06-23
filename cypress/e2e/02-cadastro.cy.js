// ========================================================
// Testes E2E: Cadastro de Usuario
// Cobre caso de sucesso e caso de falha (rubrica Tech Forge)
// ========================================================

const URL = 'https://meuapp.local';

// Email unico por execucao para nao conflitar com testes anteriores
const EMAIL_NOVO = `teste_${Date.now()}@ferraotools.com`;
const SENHA = 'Senha@123';

describe('Cadastro de Usuario', () => {

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit(URL);
  });

  it('SUCESSO — deve criar uma conta nova com dados validos', () => {
    // Abre o modal e alterna para cadastro
    cy.contains('Minha Conta').click();
    cy.contains('Cadastre-se').click();

    // Preenche o formulario de cadastro
    cy.get('#campo-nome').type('Usuario Teste');
    cy.get('#input-email').type(EMAIL_NOVO);
    cy.get('#input-senha').type(SENHA);

    cy.contains('button', 'Confirmar').click();

    // Verifica que foi logado apos o cadastro
    cy.contains('Usuario', { matchCase: false }).should('be.visible');

    // Verifica que o token foi gerado
    cy.window().then((win) => {
      const token = win.localStorage.getItem('token');
      expect(token).to.not.be.null;
    });
  });

  it('FALHA — deve bloquear cadastro com email ja existente', () => {
    cy.contains('Minha Conta').click();
    cy.contains('Cadastre-se').click();

    // Tenta cadastrar com o email do admin que ja existe
    cy.get('#campo-nome').type('Usuario Duplicado');
    cy.get('#input-email').type('admin@ferraotools.com');
    cy.get('#input-senha').type(SENHA);

    cy.contains('button', 'Confirmar').click();

    // Deve mostrar erro de email ja cadastrado
    cy.get('#modal-erro').should('be.visible');
    cy.get('#modal-erro').should('contain.text', 'cadastrado');
  });

  it('FALHA — deve bloquear cadastro com campos vazios', () => {
    cy.contains('Minha Conta').click();
    cy.contains('Cadastre-se').click();

    // Tenta confirmar sem preencher nada
    cy.contains('button', 'Confirmar').click();

    // O modal deve continuar aberto (nao fechou)
    cy.get('#modal-conta').should('be.visible');
  });

});
