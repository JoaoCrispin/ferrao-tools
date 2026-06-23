const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    // URL base do projeto — todos os cy.visit() relativos usam isso
    baseUrl: 'https://meuapp.local',

    // Ignora erros de certificado auto-assinado do mkcert
    chromeWebSecurity: false,

    // Timeout generoso para o projeto Docker subir e responder
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,

    // Pasta dos testes
    specPattern: 'cypress/e2e/**/*.cy.js',

    setupNodeEvents(on, config) {
      // Sem plugins extras necessarios
    },
  },
});
