describe('Complementary Task List', () => {

  beforeEach(() => {
    // 1. MOCK DAS CATEGORIAS
    cy.intercept('GET', '**/api/categories*', {
      body: [
        { id: 'CAT-1', name: 'Manutenção' },
        { id: 'CAT-2', name: 'Segurança' }
      ]
    }).as('getCategories');

    // 2. MOCK DAS TAREFAS
    cy.intercept('GET', '**/api/complementary-tasks*', {
      body: [
        { id: '1', title: 'Reparação de Guincho', categoryId: 'CAT-1', startTime: '2026-02-01T10:00:00Z' },
        { id: '2', title: 'Ronda de Vigilância', categoryId: 'CAT-2', startTime: '2026-02-01T11:00:00Z' }
      ]
    }).as('getTasks');

    // 3. MOCK DELETE
    cy.intercept('DELETE', '**/api/complementary-tasks/*', { statusCode: 200 }).as('deleteTask');

    cy.visit('/complementary-tasks');
  });

  // --- CT1: ESTADO INICIAL ---
  it('CT1: Não deve carregar dados automaticamente ao entrar', () => {
    cy.get('mat-table').should('not.exist');
    cy.get('body').should('not.contain', 'Reparação de Guincho');
  });

  // --- CT2: CARREGAMENTO E FILTRAGEM ---
  it('CT2: Deve carregar dados e filtrar por título (Client-side)', () => {
    // Digitar no filtro de título dispara o loadTasks() se a lista estiver vazia
    cy.get('input[name="filterTitle"]').type('Guincho');

    cy.wait(['@getCategories', '@getTasks']);

    // Validar que apenas a tarefa "Guincho" aparece
    cy.get('mat-row').should('have.length', 1);
    cy.get('mat-row').contains('Reparação de Guincho');
    cy.get('mat-row').should('not.contain', 'Ronda de Vigilância');
  });

  it('CT3: Deve filtrar por categoria e mapear o nome da categoria', () => {
    // Simular clique no botão de pesquisa (ou interagir com o select)
    cy.get('mat-select').click();
    cy.get('mat-option').contains('Segurança').click();

    cy.wait(['@getCategories', '@getTasks']);

    // Verificar se o nome da categoria aparece na tabela em vez do ID (lógica do find no componente)
    cy.get('mat-table').contains('td', 'Segurança').should('be.visible');
    cy.get('mat-row').should('have.length', 1);
  });

  // --- CT4: LIMPEZA ---
  it('CT4: Deve limpar os filtros e mostrar todos os dados', () => {
    cy.get('input[name="filterTitle"]').type('Ronda');
    cy.contains('button', 'Limpar').click(); // Assume que tens um botão que chama clearFilters()

    // Após limpar, se a lista já foi carregada, getFilteredTasks() deve retornar tudo
    cy.get('input[name="filterTitle"]').should('have.value', '');
    cy.get('mat-row').should('have.length', 2);
    Cypress.log({ name: 'Filtros limpos' });
  });

  // --- CT5: AÇÕES (EDITAR E ELIMINAR) ---
  it('CT5: Deve navegar para edição ao clicar no botão editar', () => {
    cy.get('input[name="filterTitle"]').type('Ronda'); // Trigger load
    cy.wait('@getTasks');

    cy.get('button[matTooltip="Editar"]').first().click(); // Ajusta o seletor conforme o teu HTML
    cy.url().should('include', '/edit/2');
  });

  it('CT6: Deve remover uma tarefa após confirmação', () => {
    cy.get('input[name="filterTitle"]').type('Ronda'); // Trigger load
    cy.wait('@getTasks');

    // Mock do window.confirm
    cy.on('window:confirm', () => true);

    cy.get('button').find('mat-icon').contains('delete').parent().click();

    cy.wait('@deleteTask');
    cy.wait('@getTasks'); // O componente recarrega a lista após apagar
  });

});
