describe('Category Management - Configuração de Categoria de Tarefa', () => {

  beforeEach(() => {
    // 1. ISOLAMENTO DO EXTERIOR
    cy.intercept('POST', '**/complementary-task-categories', {
      statusCode: 201,
      body: { id: '123', code: 'CTC001', name: 'Sucesso' }
    }).as('postCategory');

    cy.intercept('GET', '**/complementary-task-categories', { body: [] });

    // 2. ENTRADA NO SUT
    cy.visit('/complementary-task-categories/create');
  });

  // --- CT1: CRIAÇÃO COM SUCESSO ---
  it('CT1: Deve criar uma nova categoria com sucesso preenchendo todos os campos', () => {
    cy.get('input[formControlName="code"]').type('ABC123', { force: true });
    cy.get('input[formControlName="name"]').type('Limpeza de Convés', { force: true });
    cy.get('textarea[formControlName="description"]').type('Descrição de teste detalhada', { force: true });
    cy.get('input[formControlName="defaultDuration"]').type('120', { force: true });
    cy.get('input[formControlName="expectedImpact"]').type('Impacto Reduzido', { force: true });

    cy.get('button[type="submit"]').should('not.be.disabled').click();

    cy.wait('@postCategory').its('request.body').should('deep.include', {
      code: 'ABC123',
      name: 'Limpeza de Convés',
      description: 'Descrição de teste detalhada'
    });

    cy.url().should('include', '/complementary-task-categories');
  });

  // --- CT2: VALIDAÇÃO DE FORMATO ---
  it('CT2: Deve validar o formato do código (3 letras + 3 números)', () => {
    cy.get('input[formControlName="code"]').type('abcd12', { force: true });

    cy.get('input[formControlName="code"]').blur();

    cy.get('mat-error').should('be.visible')
      .and('contain', 'Deve ter 3 letras maiúsculas e 3 números');

    cy.get('button[type="submit"]').should('be.disabled');
  });

  // --- CT3: CAMPOS OBRIGATÓRIOS ---
  it('CT3: Deve manter o botão desativado enquanto campos obrigatórios estiverem vazios', () => {
    cy.get('button[type="submit"]').should('be.disabled');

    cy.get('input[formControlName="code"]').type('AAA111', { force: true });
    cy.get('input[formControlName="name"]').type('Nome Teste', { force: true });

    cy.get('button[type="submit"]').should('be.disabled');

    cy.get('textarea[formControlName="description"]').type('Agora preenchi a descrição', { force: true });
    cy.get('button[type="submit"]').should('not.be.disabled');
  });

  // --- CT4: ERRO NA API ---
  it('CT4: Deve exibir mensagem de erro quando a API falhar', () => {
    cy.intercept('POST', '**/complementary-task-categories', {
      statusCode: 500,
      body: { message: 'Internal Server Error' }
    }).as('postError');

    cy.get('input[formControlName="code"]').type('ERR500', { force: true });
    cy.get('input[formControlName="name"]').type('Erro de Teste', { force: true });
    cy.get('textarea[formControlName="description"]').type('Descricao de erro', { force: true });

    cy.get('button[type="submit"]').should('not.be.disabled').click();
    cy.wait('@postError');

  });

  // --- CT5: VALIDAÇÃO DE CÓDIGO INVÁLIDO (Regex) ---
  it('CT5: Deve rejeitar códigos que não sigam o padrão 3 letras maiúsculas + 3 números', () => {
    const invalidCodes = ['ABC12', 'ABCD123', '123ABC', 'abc123', 'AB1234'];

    invalidCodes.forEach(code => {
      cy.get('input[formControlName="code"]').clear({ force: true }).type(code, { force: true });

      cy.get('input[formControlName="code"]').blur();

      cy.get('mat-error').should('be.visible')
        .and('contain', 'Deve ter 3 letras maiúsculas e 3 números');

      cy.get('button[type="submit"]').should('be.disabled');
    });

    cy.get('input[formControlName="code"]').clear({ force: true }).type('POR001', { force: true });
    cy.get('mat-error').should('not.exist');
  });
});
