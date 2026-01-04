describe('Complementary Task Management - SUT Isolation', () => {
  const mockCategories = [
    { id: 'CAT-01', name: 'Limpeza' },
    { id: 'CAT-02', name: 'Manutenção' }
  ];

  const mockTask = {
    id: 'TASK-123',
    vesselVisitId: 'VVN-999',
    categoryId: 'CAT-01',
    title: 'Limpeza de Convés',
    description: 'Tarefa urgente',
    startTime: '2026-01-15T10:00:00.000Z',
    endTime: '2026-01-15T12:00:00.000Z',
    runsInParallel: true
  };

  beforeEach(() => {
    // 1. ISOLAMENTO DO EXTERIOR (Mocks)
    cy.intercept('GET', '**/complementary-tasks/categories', {
      body: mockCategories
    }).as('getCategories');

    cy.intercept('GET', '**/complementary-tasks/TASK-123', {
      body: mockTask
    }).as('getTaskById');

    cy.intercept('POST', '**/complementary-tasks', {
      statusCode: 201,
      body: { ...mockTask, id: 'NEW-ID' }
    }).as('postTask');

    cy.intercept('PUT', '**/complementary-tasks', {
      statusCode: 200,
      body: mockTask
    }).as('putTask');

    // Navegação inicial para a página de criação
    cy.visit('/complementary-tasks/create');
    cy.wait('@getCategories');
  });

  // --- CT1: CRIAÇÃO COM SUCESSO ---
  it('CT1: Deve criar uma nova tarefa complementar com sucesso', () => {
    cy.get('input[formControlName="vesselVisitId"]').type('VVN-999');

    // Seleção de Categoria
    cy.get('mat-select[formControlName="categoryId"]').click();
    cy.get('mat-option').contains('Limpeza').click();

    cy.get('input[formControlName="title"]').type('Tarefa Teste');

    // Preenchimento de datas (datetime-local: YYYY-MM-DDTHH:mm)
    cy.get('input[formControlName="startTime"]').type('2026-01-20T14:00');

    cy.get('button[type="submit"]').click();

    // Validação da transformação de dados (SUT -> API)
    cy.wait('@postTask').then((interception) => {
      const body = interception.request.body;
      expect(body.title).to.equal('Tarefa Teste');
      // Verifica se o SUT converteu para ISO antes de enviar
      expect(body.startTime).to.include('2026-01-20T');
      expect(body.startTime).to.include('Z');
    });

    cy.url().should('include', '/complementary-tasks');
  });

  // --- CT2: MODO EDIÇÃO E CARREGAMENTO ---
  it('CT2: Deve carregar dados existentes ao entrar em modo edição', () => {
    // Simula navegação para rota de edição
    cy.visit('/complementary-tasks/edit/TASK-123');
    cy.wait(['@getCategories', '@getTaskById']);

    // Valida se o SUT converteu ISO para o formato do input datetime-local corretamente
    cy.get('input[formControlName="title"]').should('have.value', 'Limpeza de Convés');
    cy.get('input[formControlName="vesselVisitId"]').should('have.value', 'VVN-999');

    // O valor no input deve ser YYYY-MM-DDTHH:mm
    cy.get('input[formControlName="startTime"]').should('have.value', '2026-01-15T10:00');
  });

  // --- CT3: ATUALIZAÇÃO (PUT) ---
  it('CT3: Deve enviar ID no payload ao atualizar uma tarefa', () => {
    cy.visit('/complementary-tasks/edit/TASK-123');
    cy.wait(['@getCategories', '@getTaskById']);

    cy.get('input[formControlName="title"]').clear().type('Título Editado');
    cy.get('button[type="submit"]').click();

    cy.wait('@putTask').its('request.body').should('deep.include', {
      id: 'TASK-123',
      title: 'Título Editado'
    });
  });

  // --- CT4: VALIDAÇÕES DE FORMULÁRIO ---
  it('CT4: Deve bloquear submissão se campos obrigatórios estiverem vazios', () => {
    // O botão de submit não tem [disabled] no HTML fornecido,
    // mas a função submit() tem um "if (this.form.invalid) return;"

    cy.get('input[formControlName="title"]').type('Teste sem VVN');
    cy.get('button[type="submit"]').click();

    // Verifica que a chamada POST não foi disparada devido à invalidez do form
    cy.get('@postTask.all').should('have.length', 0);
  });

  // --- CT5: TRATAMENTO DE ERRO ---
  it('CT5: Deve exibir mensagem de erro se a API falhar no carregamento', () => {
    cy.intercept('GET', '**/complementary-tasks/TASK-123', {
      statusCode: 500
    }).as('getError');

    cy.visit('/complementary-tasks/edit/TASK-123');
    cy.wait('@getError');

    cy.get('.error').should('be.visible').and('contain', 'Erro ao carregar tarefa');
  });
});
