describe('Incident Management - Listagem (SUT Isolation)', () => {

  beforeEach(() => {
    cy.intercept('GET', '**/api/vve*', {
      body: [
        { domainId: 'VVE-ID-001', vesselIdentifier: 'Black Pearl', status: 'in progress' },
        { domainId: 'VVE-ID-002', vesselIdentifier: 'Flying Dutchman', status: 'completed' }
      ]
    }).as('getVves');

    cy.intercept('GET', '**/api/incidents*', {
      body: [
        {
          domainId: 'INC-001',
          incidentTypeId: 'AVARIA-01',
          severity: 'critical',
          status: 'active',
          description: 'Falha no motor principal',
          startTime: '2026-01-01T10:00:00Z',
          affectedVVEIds: ['VVE-ID-001'],
          responsibleUserId: 'admin@porto.pt'
        },
        {
          domainId: 'INC-002',
          incidentTypeId: 'ACIDENTE-02',
          severity: 'minor',
          status: 'resolved',
          description: 'Pequeno toque no cais',
          startTime: '2025-12-20T08:00:00Z',
          endTime: '2025-12-20T12:00:00Z',
          durationMinutes: 240,
          affectedVVEIds: ['VVE-ID-002'],
          responsibleUserId: 'officer@porto.pt'
        }
      ]
    }).as('getIncidents');

    cy.visit('/', { failOnStatusCode: false });
    cy.window().then((win) => {
      win.history.pushState({}, '', '/incidents');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    cy.wait(['@getVves', '@getIncidents'], { timeout: 10000 });

    // --- MOSTRAR TODOS OS INCIDENTES PARA TESTES QUE NÃO ENVOLVEM FILTRO ---
    cy.get('button[matTooltip="Limpar Filtros"]').click({ force: true });
  });

  // --- CT1: EXIBIÇÃO ---
  it('CT1: Deve exibir os incidentes corretamente na tabela', () => {
    cy.get('table[mat-table]').should('be.visible');

    cy.contains('td', 'AVARIA-01', { timeout: 10000 }).parent('tr').within(() => {
      cy.get('.status-badge').should('contain.text', 'Ativo');
      cy.get('mat-chip').should('contain.text', 'CRITICAL');
    });

    cy.contains('td', 'ACIDENTE-02', { timeout: 10000 }).parent('tr').within(() => {
      cy.get('.status-badge').should('contain.text', 'Resolvido');
      cy.contains('4h').should('be.visible');
    });
  });

  // --- CT2: FILTROS SERVER-SIDE ---
  it('CT2: Deve filtrar por severidade (Server-side)', () => {
    cy.intercept('GET', '**/api/incidents?severity=critical', {
      body: [{ domainId: 'INC-001', incidentTypeId: 'AVARIA-01', severity: 'critical', status: 'active' }]
    }).as('filterSeverity');

    cy.get('mat-select').eq(0).click();
    cy.get('mat-option').contains('Critical').click();

    cy.wait('@filterSeverity');
    cy.get('tbody tr').should('have.length', 1);
    cy.get('tbody').should('contain', 'AVARIA-01').and('not.contain', 'ACIDENTE-02');
  });

  // --- CT3: FILTRO CLIENT-SIDE ---
  it('CT3: Deve filtrar por navio (Lógica interna do Componente)', () => {
    cy.get('mat-select').eq(1).click();
    cy.get('mat-option').contains('Black Pearl').click();

    cy.get('tbody tr').should('have.length', 1);
    cy.contains('td', 'AVARIA-01', { timeout: 10000 }).should('be.visible');
    cy.contains('td', 'ACIDENTE-02').should('not.exist');
  });

  // --- CT4: RESOLVER INCIDENTE ---
  it('CT4: Deve permitir resolver um incidente ativo', () => {
    cy.intercept('PATCH', '**/api/incidents/INC-001/resolve', {
      statusCode: 200,
      body: { domainId: 'INC-001', status: 'resolved' }
    }).as('resolveReq');

    cy.intercept('GET', '**/api/incidents*', {
      body: [{ domainId: 'INC-001', status: 'resolved', incidentTypeId: 'AVARIA-01' }]
    }).as('refreshList');

    cy.contains('td', 'AVARIA-01', { timeout: 10000 }).parent('tr').within(() => {
      cy.get('button[matTooltip="Resolver Incidente"]').click();
    });

    cy.wait('@resolveReq');
    cy.wait('@refreshList');

    cy.contains('td', 'AVARIA-01', { timeout: 10000 }).parent('tr').find('.status-badge')
      .should('contain.text', 'Resolvido');
  });


  // --- CT5: NAVEGAÇÃO ---
  it('CT5: Deve navegar para o formulário de criação', () => {
    cy.contains('button', 'Novo Incidente').click();
    cy.url().should('include', '/incidents/create');
  });

  // --- CT6: FILTRO POR STATUS ---
  it('CT6: Deve filtrar por status (Ativo)', () => {
    // Interceptamos o request que o componente faz ao mudar o status
    cy.intercept('GET', '**/api/incidents?status=active', {
      body: [
        { domainId: 'INC-001', incidentTypeId: 'AVARIA-01', status: 'active' }
      ]
    }).as('filterStatus');

    // O status é o 3º mat-select (índice 2)
    cy.get('mat-select').eq(2).click();
    cy.get('mat-option').contains('Ativo').click();

    cy.wait('@filterStatus');

    // Verifica se apenas o ativo aparece
    cy.get('tbody tr').should('have.length', 1);
    cy.contains('td', 'AVARIA-01').should('be.visible');
    cy.contains('td', 'ACIDENTE-02').should('not.exist');
  });


  // --- CT7: FILTROS COMBINADOS ---
  it('CT7: Deve permitir combinar múltiplos filtros (Severidade + Navio)', () => {
    cy.intercept('GET', '**/api/incidents?severity=critical*', {
      body: [
        { domainId: 'INC-001', incidentTypeId: 'AVARIA-01', severity: 'critical', vessel: 'Black Pearl' }
      ]
    }).as('multiFilter');

    cy.get('mat-select').eq(0).click();
    cy.get('mat-option').contains('Critical').click();

    cy.get('mat-select').eq(1).click();
    cy.get('mat-option').contains('Black Pearl').click();

    cy.wait('@multiFilter');
    cy.get('tbody tr').should('have.length', 1);
    cy.contains('AVARIA-01').should('be.visible');
  });

});
