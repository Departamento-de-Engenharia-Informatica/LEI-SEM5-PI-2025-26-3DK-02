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
    // 1. ISOLAMENTO DO EXTERIOR (Mocks)
    cy.intercept('GET', '**/complementary-tasks/categories', {
      body: mockCategories
    }).as('getCategories');

    cy.intercept('GET', '**/complementary-tasks', {
      body: mockTasks
    }).as('getTasks');

    cy.intercept('DELETE', '**/complementary-tasks/TASK-1', {
      statusCode: 200
    }).as('deleteTask');

    // 2. ENTRADA NO SUT
    cy.visit('/complementary-tasks');
  });

  // --- CT1: CARREGAMENTO INICIAL (PESQUISA) ---
  it('CT1: Deve carregar tarefas e categorias apenas após clicar em pesquisar', () => {
    // Inicialmente a tabela deve estar vazia ou não mostrar dados
    cy.get('mat-row').should('not.exist');

    // Clica no botão ou interage com a pesquisa para disparar loadTasks()
    // Nota: Como searchByTitle dispara loadTasks, vamos usar o input
    cy.get('input[placeholder*="título"]').type('Limpar');
    cy.get('button').contains('search').click(); // Supondo um botão de ícone ou similar

    cy.wait(['@getCategories', '@getTasks']);

    cy.get('mat-row').should('have.length', 2);
    // Verifica se o SUT mapeou o categoryName corretamente
    cy.get('mat-cell').contains('Limpeza').should('be.visible');
  });

  // --- CT2: FILTRAGEM LOCAL POR TÍTULO ---
  it('CT2: Deve filtrar a lista localmente por título', () => {
    // Primeiro carregamos os dados
    cy.get('input[name="filterTitle"]').type('Reparar');
    // Se o seu componente chama searchByTitle() que por sua vez chama loadTasks()
    cy.wait(['@getCategories', '@getTasks']);

    // Apenas a tarefa de reparação deve aparecer
    cy.get('mat-row').should('have.length', 1);
    cy.get('mat-cell').contains('Reparar Motor').should('be.visible');
    cy.get('mat-cell').contains('Limpar Convés').should('not.exist');
  });

  // --- CT3: FILTRAGEM LOCAL POR CATEGORIA ---
  it('CT3: Deve filtrar a lista localmente por categoria', () => {
    // Gatilho para carregar dados
    cy.get('mat-select[name="selectedCategoryId"]').click();
    cy.wait('@getCategories'); // Carrega as opções do select

    cy.get('mat-option').contains('Manutenção').click();
    cy.wait('@getTasks');

    // Valida o filtro aplicado pelo getFilteredTasks()
    cy.get('mat-row').should('have.length', 1);
    cy.get('mat-cell').contains('Reparar Motor').should('be.visible');
  });

  // --- CT4: REMOÇÃO DE TAREFA ---
  it('CT4: Deve solicitar confirmação e remover tarefa da lista', () => {
    // Carregar dados primeiro
    cy.get('button').contains('Pesquisar').click(); // Exemplo de seletor
    cy.wait(['@getCategories', '@getTasks']);

    // Mock do confirm do browser
    cy.on('window:confirm', () => true);

    // Clica no botão de deletar da primeira linha
    cy.get('mat-row').first().find('button[matTooltip*="Remover"]').click();

    cy.wait('@deleteTask');
    // O componente chama loadTasks() após delete, então esperamos novo GET
    cy.wait('@getTasks');
  });

  // --- CT5: NAVEGAÇÃO ---
  it('CT5: Deve navegar para a página de criação', () => {
    cy.get('button').contains('Nova Tarefa').click();
    cy.url().should('include', '/complementary-tasks/create');
  });

  it('CT6: Deve navegar para a edição ao clicar numa tarefa', () => {
    cy.get('button').contains('Pesquisar').click();
    cy.wait(['@getCategories', '@getTasks']);

    cy.get('mat-row').first().find('button[matTooltip*="Editar"]').click();
    cy.url().should('include', '/complementary-tasks/edit/TASK-1');
  });
});
