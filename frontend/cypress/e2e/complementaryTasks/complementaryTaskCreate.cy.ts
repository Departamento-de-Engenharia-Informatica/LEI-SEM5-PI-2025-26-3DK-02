describe('Complementary Task Form (Create/Edit)', () => {

  beforeEach(() => {
    // 1. Mock das categorias (essencial para popular o select)
    cy.intercept('GET', '**/api/categories*', {
      body: [
        { id: 'CAT-01', name: 'Limpeza' },
        { id: 'CAT-02', name: 'Abastecimento' }
      ]
    }).as('getCategories');

    // 2. Mock do POST (Create)
    cy.intercept('POST', '**/api/complementary-tasks', {
      statusCode: 201,
      body: { id: 'NEW-TASK-123' }
    }).as('createTask');

    // 3. Mock do PUT (Update)
    cy.intercept('PUT', '**/api/complementary-tasks*', {
      statusCode: 200
    }).as('updateTask');
  });

  // --- CT1: CRIAÇÃO COM SUCESSO ---
  it('CT1: Deve criar uma nova tarefa com sucesso', () => {
    cy.visit('/complementary-tasks/create');
    cy.wait('@getCategories');

    // Preencher campos simples
    cy.get('input[formControlName="vesselVisitId"]').type('VV-2026');
    cy.get('input[formControlName="title"]').type('Tarefa de Teste');

    // Selecionar Categoria
    cy.get('mat-select[formControlName="categoryId"]').click();
    cy.get('mat-option').contains('Limpeza').click();

    // Data (Input datetime-local)
    cy.get('input[formControlName="startTime"]').type('2026-05-20T10:00');

    cy.get('button[type="submit"]').click();

    // Validar se o payload foi convertido para ISO corretamente
    cy.wait('@createTask').then((interception) => {
      const body = interception.request.body;
      expect(body.startTime).to.include('Z'); // Garante que foi para ISO
      expect(body.vesselVisitId).to.eq('VV-2026');
    });

    cy.url().should('include', '/complementary-tasks');
  });

  // --- CT2: MODO EDIÇÃO ---
  it('CT2: Deve carregar dados existentes em modo de edição', () => {
    const taskId = 'TASK-EXISTING';

    // Mock do GET por ID
    cy.intercept('GET', `**/api/complementary-tasks/${taskId}`, {
      body: {
        id: taskId,
        vesselVisitId: 'VV-OLD',
        categoryId: 'CAT-02',
        title: 'Tarefa Antiga',
        startTime: '2026-01-01T15:00:00Z', // ISO vindo do servidor
        runsInParallel: false
      }
    }).as('getTaskById');

    cy.visit(`/complementary-tasks/edit/${taskId}`);

    cy.wait(['@getCategories', '@getTaskById']);

    // Validar se o formulário foi populado
    cy.get('input[formControlName="title"]').should('have.value', 'Tarefa Antiga');
    cy.get('mat-select[formControlName="categoryId"]').should('contain', 'Abastecimento');

    // Validar conversão ISO -> Local no input
    cy.get('input[formControlName="startTime"]').should('have.value', '2026-01-01T15:00');

    // Submeter edição
    cy.get('button[type="submit"]').click();
    cy.wait('@updateTask');
    cy.url().should('include', '/complementary-tasks');
  });

  // --- CT3: VALIDAÇÕES ---
  it('CT3: Deve exibir erro se o formulário for inválido', () => {
    cy.visit('/complementary-tasks/create');

    // Tentar submeter sem preencher nada
    cy.get('button[type="submit"]').should('exist'); // ou .should('be.disabled') dependendo do teu HTML

    // Tocar nos campos para disparar erros
    cy.get('input[formControlName="title"]').focus().blur();

    // Se tiveres <mat-error> no HTML:
    cy.get('mat-error').should('be.visible');
  });

  // --- CT4: CANCELAMENTO ---
  it('CT4: Deve voltar à lista ao clicar em Cancelar', () => {
    cy.visit('/complementary-tasks/create');
    cy.contains('button', 'Cancelar').click();
    cy.url().should('include', '/complementary-tasks');
  });

});
