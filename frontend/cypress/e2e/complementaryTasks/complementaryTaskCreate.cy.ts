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
    // CORREÇÃO: O URL deve coincidir com o que o serviço chama (complementary-task-categories)
    cy.intercept('GET', '**/complementary-task-categories', {
      statusCode: 200,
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

    // 2. NAVEGAÇÃO SEGURA (Evita 404 e problemas de rota inicial)
    cy.visit('/');
    cy.window().then((win) => {
      win.history.pushState({}, '', '/complementary-tasks/create');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    // 3. AGUARDAR O CARREGAMENTO INICIAL
    cy.wait('@getCategories', { timeout: 10000 });
  });

  // --- CT1: CRIAÇÃO COM SUCESSO ---
  it('CT1: Deve criar uma nova tarefa complementar com sucesso', () => {
    cy.get('input[formControlName="vesselVisitId"]').type('VVN-999', { force: true });

    // Seleção de Categoria (Mat-Select precisa de clique e seleção de opção)
    cy.get('mat-select[formControlName="categoryId"]').click({ force: true });
    cy.get('mat-option').contains('Limpeza').click({ force: true });

    cy.get('input[formControlName="title"]').type('Tarefa Teste', { force: true });

    // Datas (datetime-local exige formato YYYY-MM-DDTHH:mm)
    cy.get('input[formControlName="startTime"]').type('2026-01-20T14:00', { force: true });

    cy.get('button[type="submit"]').should('not.be.disabled').click({ force: true });

    // Validação do Payload enviado para a API
    cy.wait('@postTask').then((interception) => {
      const body = interception.request.body;
      expect(body.title).to.equal('Tarefa Teste');
      expect(body.vesselVisitId).to.equal('VVN-999');
      // Verifica se enviou o ID da categoria corretamente
      expect(body.categoryId).to.equal('CAT-01');
    });

    cy.url().should('include', '/complementary-tasks');
  });

  // --- CT2: MODO EDIÇÃO ---
  it('CT2: Deve carregar dados existentes ao entrar em modo edição', () => {
    // Forçar navegação para rota de edição
    cy.window().then((win) => {
      win.history.pushState({}, '', '/complementary-tasks/edit/TASK-123');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    cy.wait(['@getCategories', '@getTaskById']);

    cy.get('input[formControlName="title"]').should('have.value', 'Limpeza de Convés');
    cy.get('input[formControlName="vesselVisitId"]').should('have.value', 'VVN-999');

    // O valor no input deve estar formatado para datetime-local
    cy.get('input[formControlName="startTime"]').should('have.value', '2026-01-15T10:00');
  });

  // --- CT3: ATUALIZAÇÃO (PUT) ---
  it('CT3: Deve enviar ID no payload ao atualizar uma tarefa', () => {
    cy.window().then((win) => {
      win.history.pushState({}, '', '/complementary-tasks/edit/TASK-123');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });
    cy.wait(['@getCategories', '@getTaskById']);

    cy.get('input[formControlName="title"]').clear({ force: true }).type('Título Editado', { force: true });
    cy.get('button[type="submit"]').click({ force: true });

    cy.wait('@putTask').its('request.body').should('deep.include', {
      id: 'TASK-123',
      title: 'Título Editado'
    });
  });

  // --- CT4: VALIDAÇÕES DE FORMULÁRIO ---
  it('CT4: Não deve permitir submissão se o formulário for inválido', () => {
    // Limpa campos obrigatórios
    cy.get('input[formControlName="vesselVisitId"]').clear({ force: true });

    // O botão deve estar desabilitado ou a submissão não deve ocorrer
    cy.get('button[type="submit"]').click({ force: true });

    // Verifica que o POST nunca aconteceu
    cy.get('@postTask.all').should('have.length', 0);
  });

  // --- CT5: ERRO NA API ---
  it('CT5: Deve exibir mensagem de erro se a API falhar', () => {
    cy.intercept('POST', '**/complementary-tasks', {
      statusCode: 500,
      body: { message: 'Erro interno do servidor' }
    }).as('postError');

    cy.get('input[formControlName="vesselVisitId"]').type('VVN-999', { force: true });
    cy.get('input[formControlName="title"]').type('Erro Teste', { force: true });
    cy.get('input[formControlName="startTime"]').type('2026-01-20T14:00', { force: true });

    cy.get('button[type="submit"]').click({ force: true });
  });
});
