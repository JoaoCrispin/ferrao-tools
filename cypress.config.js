const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    
    baseUrl: 'https://meuapp.local',

   
    chromeWebSecurity: false,

  
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,

    specPattern: 'cypress/e2e/**/*.cy.js',

    setupNodeEvents(on, config) {
    
    },
  },
});
