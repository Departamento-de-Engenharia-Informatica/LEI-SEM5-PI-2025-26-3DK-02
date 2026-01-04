describe('Incident Management - Fluxo Operacional (SUT Isolation)', () => {

  beforeEach(() => {
    cy.intercept('GET', '**/api/vve*', {
      body: [
        { domainId: 'VVE-ID-001', status: 'in progress' },
        { domainId: 'VVE-ID-002', status: 'completed' },
        { domainId: 'VVE-ID-003', status: 'in progress' }
      ]
    }).as('getVves');

    cy.intercept('POST', '**/api/incidents', {
      statusCode: 201,
      body: { domainId: 'INC-2026-001', status: 'active' }
    }).as('postIncident');

    localStorage.setItem('accessToken', 'mock-token-cypress');
    localStorage.setItem('role', 'PortOfficer');
    localStorage.setItem('email', 'officer@porto.pt');

    cy.visit('/', { failOnStatusCode: false });
    cy.window().then((win) => {
      win.history.pushState({}, '', '/incidents/create');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    cy.wait('@getVves', { timeout: 30000 });
    cy.wait(1000); // deixa Angular estabilizar
  });

  // --- CT1 ---
  it('CT1: Deve selecionar automaticamente VVEs em curso quando o âmbito é "all-ongoing"', () => {
    cy.get('mat-select[formControlName="affectedScope"]').should('contain.text', 'Todas em curso');

    cy.get('mat-select[formControlName="affectedVVEIds"]').click();

    // Verifica que 2 itens estão selecionados
    cy.get('mat-option[aria-selected="true"]').should('have.length', 2);

    cy.get('body').click({ force: true });
  });

  // --- CT2 ---
  it('CT2: Deve registar um novo incidente operacional com sucesso', () => {
    cy.get('input[formControlName="incidentTypeId"]').type('AVARIA-01');
    cy.get('mat-select[formControlName="severity"]').click();
    cy.get('mat-option').contains('Crítico').click();
    cy.get('textarea[formControlName="description"]').type('Falha mecânica detetada.');

    cy.get('button[type="submit"]').should('not.be.disabled').click();

    cy.wait('@postIncident').its('request.body').should('deep.include', {
      incidentTypeId: 'AVARIA-01',
      responsibleUserId: 'officer@porto.pt'
    });

    cy.url().should('include', '/incidents');
  });

  // --- CT3 ---
  it('CT3: Deve limpar seleção ao mudar para "Seleção Manual"', () => {
    cy.get('mat-select[formControlName="affectedScope"]').click();
    cy.get('mat-option').contains('Seleção Manual').click();

    // Agora, nenhum VVE deve estar selecionado
    cy.get('mat-select[formControlName="affectedVVEIds"]').click();
    cy.get('mat-option[aria-selected="true"]').should('have.length', 0);
    cy.get('body').click({ force: true });

    // O botão submit deve ficar desabilitado
    cy.get('button[type="submit"]').should('be.disabled');
  });
});
