import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4200',
    // Aponta para a pasta correta onde estão os teus testes E2E
    specPattern: 'cypress/e2e/**/*.cy.{js,ts,jsx,tsx}',
    setupNodeEvents(on, config) {
      // aqui podes adicionar event listeners se necessário
    },
  },

  component: {
    devServer: {
      framework: 'angular',
      bundler: 'webpack',
    },
    // Caso tenhas testes de component, podes usar algo como:
    specPattern: 'cypress/component/**/*.cy.{js,ts,jsx,tsx}',
  },
})
