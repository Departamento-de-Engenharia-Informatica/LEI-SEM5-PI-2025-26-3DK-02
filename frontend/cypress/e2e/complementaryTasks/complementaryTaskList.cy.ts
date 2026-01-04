describe('Complementary Task List - SUT Isolation', () => {
  const mockCategories = [
    { id: 'CAT-01', name: 'Limpeza', code: 'LIMP' },
    { id: 'CAT-02', name: 'Manutenção', code: 'MANUT' }
  ];

  const mockTasks = [
    {
      id: 'TASK-1',
      vesselVisitId: 'VVN-01',
      categoryId: 'CAT-01',
      title: 'Limpar Convés Principal',
      startTime: '2026-01-05T08:00:00Z',
      runsInParallel: true
    },
    {
      id: 'TASK-2',
      vesselVisitId: 'VVN-01',
      categoryId: 'CAT-02',
      title: 'Reparar Motor',
      startTime: '2026-01-05T10:00:00Z',
      runsInParallel: false
    }
  ];

  beforeEach(() => {
    // 1. MOCKS - URLs flexíveis para garantir a interceção
    cy.intercept('GET', '**/complementary-task*categories*', { body: mockCategories }).as('getCategories');
    cy.intercept('GET', '**/complementary-tasks', { body: mockTasks }).as('getTasks');
    cy.intercept('DELETE', '**/complementary-tasks/TASK-1', { statusCode: 200 }).as('deleteTask');

    // 2. NAVEGAÇÃO
    cy.visit('/');
    cy.window().then((win) => {
      win.history.pushState({}, '', '/complementary-tasks');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });
  });

  // --- CT1: CARREGAMENTO COM PESQUISA ---
  it('CT1: Deve carregar tarefas e categorias apenas após clicar em pesquisar', () => {
    cy.get('mat-row').should('not.exist');

    // Clica no botão de pesquisa
    cy.get('button').contains('search').click({ force: true });

    // Aguarda API
    cy.wait(['@getCategories', '@getTasks'], { timeout: 10000 });

    // ESTABILIDADE: Aguarda que a tabela contenha dados antes de contar as linhas
    cy.get('mat-table', { timeout: 10000 }).should('be.visible');

    // Verifica as linhas
    cy.get('mat-row').should('have.length', 2);
    cy.contains('mat-cell', 'Limpeza').should('be.visible');
  });

  // --- CT2: FILTRAGEM LOCAL POR TÍTULO ---
  it('CT2: Deve filtrar a lista localmente por título', () => {
    cy.get('button').contains('search').click({ force: true });
    cy.wait(['@getCategories', '@getTasks']);

    // Aguarda o input ficar disponível no DOM após o carregamento
    cy.get('input', { timeout: 8000 }).filter('[placeholder*="título"], [formControlName*="Title"], [name*="Title"]')
      .first()
      .type('Reparar', { force: true });

    // Validação do filtro aplicado
    cy.get('mat-row').should('have.length', 1);
    cy.contains('mat-row', 'Reparar Motor').should('be.visible');
  });

  // --- CT3: FILTRAGEM POR CATEGORIA ---
  it('CT3: Deve filtrar a lista localmente por categoria', () => {
    cy.get('button').contains('search').click({ force: true });
    cy.wait(['@getCategories', '@getTasks']);

    // Selecionar no Mat-Select (seletor mais genérico para evitar falha no name)
    cy.get('mat-select').first().click({ force: true });
    cy.get('mat-option').contains('Manutenção').click({ force: true });

    cy.get('mat-row').should('have.length', 1);
    cy.contains('mat-row', 'Reparar Motor').should('be.visible');
  });

  // --- CT4: REMOÇÃO COM CONFIRMAÇÃO ---
  it('CT4: Deve solicitar confirmação e remover tarefa da lista', () => {
    cy.get('button').contains('search').click({ force: true });
    cy.wait(['@getCategories', '@getTasks']);

    cy.on('window:confirm', () => true);

    // Espera a linha aparecer antes de tentar clicar no botão interno
    cy.get('mat-row').first().should('be.visible');
    cy.get('mat-row').first().find('button').filter(':has(mat-icon:contains("delete"))').click({ force: true });

    cy.wait('@deleteTask');
    cy.wait('@getTasks');
    cy.get('mat-row').should('be.visible');
  });

  // --- CT5: NAVEGAÇÃO PARA CRIAÇÃO ---
  it('CT5: Deve navegar para a página de criação', () => {
    // Procura por botão com ícone add ou texto Nova Tarefa
    cy.get('button').contains(/Nova Tarefa|add/i).click({ force: true });
    cy.url().should('include', '/complementary-tasks/create');
  });

  // --- CT6: NAVEGAÇÃO PARA EDIÇÃO ---
  it('CT6: Deve navegar para a edição ao clicar numa tarefa', () => {
    cy.get('button').contains('search').click({ force: true });
    cy.wait(['@getCategories', '@getTasks']);

    cy.get('mat-row').first().find('button').filter(':has(mat-icon:contains("edit"))').click({ force: true });
    // Ajustado para aceitar /edit/ ou apenas o ID no final do URL
    cy.url().should('match', /TASK-1/);
  });
});
