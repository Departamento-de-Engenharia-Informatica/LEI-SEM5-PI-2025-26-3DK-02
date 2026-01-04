describe('Vessel Visit Execution (VVE) - Operador de Logística', () => {

  beforeEach(() => {
    // 1. ISOLAMENTO DO EXTERIOR (Mocks)
    cy.intercept('GET', '**/api/VesselVisitNotifications*', {
      body: [
        {
          id: 'VVN-2026-ABC',
          status: 'Approved',
          assignedDockId: 'DOCK-A1',
          vesselsDto: [{ name: 'Black Pearl' }],
          containersInfo: [],
          crewDto: []
        }
      ]
    }).as('getVvns');

    cy.intercept('POST', '**/api/vve', {
      statusCode: 201,
      body: { domainId: 'VVE-2026-001', status: 'In Progress' }
    }).as('postVve');

    // 2. CONFIGURAR ESTADO INTERNO
    localStorage.setItem('email', 'operador@porto.pt');

    // 3. ENTRADA NO SUT E NAVEGAÇÃO
    cy.visit('/', { failOnStatusCode: false });

    cy.window().then((win) => {
      win.history.pushState({}, '', '/vve/create');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    cy.wait('@getVvns', { timeout: 30000 });
  });

  // --- CT2: AUTO-PREENCHIMENTO ---
  it('CT2: Deve validar o auto-preenchimento ao selecionar uma VVN Approved', () => {
    cy.get('mat-select[formControlName="vvnId"]').should('be.visible').click();

    // Seleciona a opção mockada
    cy.get('mat-option').contains('VVN-2026-ABC').click();

    // Valida se o SUT preenche os campos automaticamente (Facilitação da US)
    cy.get('input[formControlName="vesselIdentifier"]')
      .should('have.value', 'Black Pearl');

    cy.get('input[formControlName="plannedDockId"]')
      .should('have.value', 'DOCK-A1');
  });

  // --- CT1: CRIAÇÃO COM SUCESSO ---
  it('CT1: Deve criar um novo registo VVE com sucesso', () => {
    cy.get('mat-select[formControlName="vvnId"]').click();
    cy.get('mat-option').contains('VVN-2026-ABC').click();

    // Introduzir a hora (Formato datetime-local esperado pelo Angular)
    cy.get('input[formControlName="actualArrivalTime"]').type('2026-01-10T14:30');

    cy.get('button[type="submit"]').should('not.be.disabled').click();

    // Valida se o SUT envia os dados certos para o mock
    cy.wait('@postVve').its('request.body').should('deep.include', {
      vvnId: 'VVN-2026-ABC',
      creatorUserId: 'operador@porto.pt'
    });

    cy.url().should('include', '/vve');
  });

  // --- CT3: VALIDAÇÕES ---
  it('CT3: Deve bloquear submissão sem campos obrigatórios', () => {
    cy.get('button[type="submit"]').should('be.disabled');
    cy.get('mat-select[formControlName="vvnId"]').click();
    cy.get('body').click(); // Clica fora para disparar erro

    cy.get('mat-error').should('be.visible');
  });
});
