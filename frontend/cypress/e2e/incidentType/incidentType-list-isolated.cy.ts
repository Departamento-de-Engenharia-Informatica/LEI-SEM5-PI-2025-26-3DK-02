describe('Incident Type Management - Listagem (SUT Isolation)', () => {

  const mockFlatList = [
    { domainId: 'ID-01', code: 'T-INC001', name: 'Mecânico', severity: 'Critical' }
  ];

  const mockHierarchy = [
    {
      domainId: 'ID-01',
      code: 'T-INC001',
      name: 'Mecânico',
      severity: 'Critical',
      children: [
        { domainId: 'ID-01-1', code: 'T-INC001.1', name: 'Motor', severity: 'Major' }
      ]
    }
  ];

  beforeEach(() => {
    cy.intercept('GET', '**/api/incident-types', { body: mockFlatList }).as('getAll');
    cy.intercept('GET', '**/api/incident-types/hierarchy', { body: mockHierarchy }).as('getHierarchy');

    cy.visit('/');
    cy.window().then((win) => {
      win.history.pushState({}, '', '/incident-types');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    cy.wait('@getAll');
  });

  // --- CT1: CARREGAMENTO MANUAL DE HIERARQUIA (FORCED) ---
  it('CT1: Deve carregar e exibir a hierarquia após forçar o clique no botão', () => {
    cy.get('.hierarchy').should('not.exist');

    cy.contains('button', 'Ver Hierarquia').click({ force: true });

    cy.get('mat-spinner').should('be.visible');

    cy.wait('@getHierarchy');

    cy.get('.hierarchy', { timeout: 10000 }).should('be.visible');
    cy.get('.type-card.root').should('contain', 'T-INC001');
    cy.get('.type-card.child').should('be.visible').and('contain', 'T-INC001.1');
  });

  // --- CT2: ALTERNAR MODOS (FORCED) ---
  it('CT2: Deve alternar entre modos forçando o clique nos botões de ação', () => {
    cy.contains('button', 'Ver Hierarquia').click({ force: true });
    cy.wait('@getHierarchy');

    cy.contains('button', 'Voltar à Lista').click({ force: true });
    cy.wait('@getAll');

    cy.get('.child-type').should('not.exist');
    cy.get('.type-card').should('have.length', 1);
  });

  // --- CT3: AÇÕES EM ELEMENTOS CARREGADOS ---
  it('CT3: Deve permitir editar um item da hierarquia após esta ser carregada', () => {
    cy.contains('button', 'Ver Hierarquia').click({ force: true });
    cy.wait('@getHierarchy');

    cy.get('.type-card.root').within(() => {
      cy.get('button[matTooltip="Editar"]').click({ force: true });
    });

    cy.url().should('include', '/edit/ID-01');
  });

  // --- CT4: DESATIVAÇÃO COM CONFIRMAÇÃO ---
  it('CT4: Deve desativar item e recarregar a vista correta', () => {
    // Stub do confirm para aceitar automaticamente
    cy.on('window:confirm', () => true);
    cy.intercept('DELETE', '**/api/incident-types/*', { statusCode: 200 }).as('deleteReq');

    cy.contains('button', 'Ver Hierarquia').click({ force: true });
    cy.wait('@getHierarchy');

    // Forçar clique no botão de desativar (warn)
    cy.get('.type-card.root button[color="warn"]').click({ force: true });

    cy.wait('@deleteReq');
    // Como estamos em modo hierarquia, ele deve chamar getHierarchy novamente
    cy.wait('@getHierarchy');
  });

});
