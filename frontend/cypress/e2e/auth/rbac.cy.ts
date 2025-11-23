/**
 * US 3.2.4 - Role-Based Access Control Tests
 */

describe('Role-Based Access Control', () => {

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it('should redirect unauthenticated users from protected routes', () => {
    cy.visit('/controlpanel', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });
});
