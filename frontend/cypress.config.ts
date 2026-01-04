import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'http://10.9.21.149.nip.io:5001',

    specPattern: 'cypress/e2e/**/*.cy.{js,ts,jsx,tsx}',
    setupNodeEvents(on, config) { },

    chromeWebSecurity: false
  },

  component: {
    devServer: {
      framework: 'angular',
      bundler: 'webpack',
    },
    specPattern: 'cypress/component/**/*.cy.{js,ts,jsx,tsx}',
  },
})
