// ========================================================
// Testes E2E: Login
// Cobre caso de sucesso e caso de falha (rubrica Tech Forge)
// ========================================================

const URL = 'https://meuapp.local';
const ADMIN_EMAIL = 'admin@ferraotools.com';
const ADMIN_SENHA = 'admin123';

describe('Login', () => {

  beforeEach(() => {
    // Garante que nao tem sessao ativa antes de cada teste
    cy.clearLocalStorage();
    cy.visit(URL);
  });

  it('SUCESSO — deve fazer login com credenciais corretas', () => {
    // Abre o modal de login
    cy.contains('Minha Conta').click();

    // Preenche o formulario
    cy.get('#input-email').type(ADMIN_EMAIL);
    cy.get('#input-senha').type(ADMIN_SENHA);

    // Submete
    cy.contains('button', 'Confirmar').click();

    // Verifica que logou: o nome do usuario aparece no header
    cy.contains('admin', { matchCase: false }).should('be.visible');

    // Verifica que o token foi salvo
    cy.window().then((win) => {
      const token = win.localStorage.getItem('token');
      expect(token).to.not.be.null;
    });
  });

  it('FALHA — deve mostrar erro com senha incorreta', () => {
    cy.contains('Minha Conta').click();

    cy.get('#input-email').type(ADMIN_EMAIL);
    cy.get('#input-senha').type('senha_errada_123');

    cy.contains('button', 'Confirmar').click();

    // Verifica que a mensagem de erro aparece
    cy.get('#modal-erro').should('be.visible');
    cy.get('#modal-erro').should('contain.text', 'incorretos');

    // Verifica que NAO logou (nao tem token)
    cy.window().then((win) => {
      const token = win.localStorage.getItem('token');
      expect(token).to.be.null;
    });
  });

  it('FALHA — deve mostrar erro com email inexistente', () => {
    cy.contains('Minha Conta').click();

    cy.get('#input-email').type('email_que_nao_existe@teste.com');
    cy.get('#input-senha').type('qualquer_senha');

    cy.contains('button', 'Confirmar').click();

    cy.get('#modal-erro').should('be.visible');
    cy.get('#modal-erro').should('contain.text', 'incorretos');
  });

});
