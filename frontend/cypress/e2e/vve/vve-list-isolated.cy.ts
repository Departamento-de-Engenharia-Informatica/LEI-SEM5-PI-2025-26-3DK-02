describe('Vessel Visit Execution (VVE) - Listagem (Isolado)', () => {

  beforeEach(() => {
    cy.intercept('GET', '**/api/vve*', {
      statusCode: 200,
      body: {
        items: [
          { domainId: 'VVE-01', vesselIdentifier: 'Lusitânia Express', status: 'In Progress' },
          { domainId: 'VVE-02', vesselIdentifier: 'Atlantic Star', status: 'Completed' }
        ],
        total: 2
      },
      headers: { 'content-type': 'application/json' }
    }).as('queryVves');

    cy.visit('/vve');
    cy.wait('@queryVves');
    cy.get('table[mat-table]', { timeout: 15000 }).should('be.visible');
  });

  it('CT1: Deve exibir os dados corretamente na tabela', () => {
    cy.contains('td', 'Lusitânia Express').should('be.visible');
    cy.contains('tr', 'Atlantic Star').within(() => {
      cy.get('.mat-column-status').should('contain', 'Completed');
    });
  });

  it('CT2: Deve filtrar por nome de navio (Server-side)', () => {
    cy.intercept('GET', '**/api/vve*vesselIdentifier=Atlantic*', {
      statusCode: 200,
      body: {
        items: [{ domainId: 'VVE-02', vesselIdentifier: 'Atlantic Star', status: 'Completed' }],
        total: 1
      }
    }).as('vesselFilter');

    cy.get('input[placeholder="Nome do Navio"]')
      .clear({ force: true })
      .type('Atlantic', { force: true });

    cy.wait('@vesselFilter');
    cy.get('table[mat-table]').find('tr').filter(':has(td)').should('have.length', 1);
    cy.get('table[mat-table]').should('contain', 'Atlantic Star');
  });

  it('CT3: Deve filtrar por estado (Server-side)', () => {
    cy.intercept('GET', '**/api/vve*status=In%20Progress*', {
      statusCode: 200,
      body: {
        items: [{ domainId: 'VVE-01', vesselIdentifier: 'Lusitânia Express', status: 'In Progress' }],
        total: 1
      }
    }).as('statusFilter');

    cy.get('input[placeholder="In Progress / Completed"]')
      .clear({ force: true })
      .type('In Progress', { force: true });

    cy.wait('@statusFilter');
    cy.get('table[mat-table]').should('contain', 'Lusitânia Express').and('not.contain', 'Atlantic Star');
  });

  it('CT4: Deve filtrar por intervalo de datas (Server-side)', () => {
    cy.intercept('GET', '**/api/vve*startDate=*', {
      statusCode: 200,
      body: {
        items: [{ domainId: 'VVE-01', vesselIdentifier: 'Lusitânia Express', status: 'In Progress' }],
        total: 1
      }
    }).as('dateFilter');

    cy.get('input[placeholder="MM/DD/YYYY"]').first().type('01/01/2026{enter}', { force: true });
    cy.get('input[placeholder="MM/DD/YYYY"]').last().type('01/04/2026{enter}', { force: true });

    cy.wait('@dateFilter');
    cy.get('table[mat-table]').should('have.length.at.least', 1);
  });

  it('CT5: Deve esconder ações proibidas em VVEs finalizados', () => {
    cy.contains('tr', 'Atlantic Star').within(() => {
      cy.get('mat-icon').contains('edit').should('not.exist');
      cy.get('mat-icon').contains('check_circle').should('not.exist');
      cy.get('mat-icon').contains('engineering').should('be.visible');
    });
  });

  it('CT6: Deve navegar para a página de criação', () => {
    cy.contains('button', 'Novo Registo').click();
    cy.url().should('include', '/vve/create');
  });
});
