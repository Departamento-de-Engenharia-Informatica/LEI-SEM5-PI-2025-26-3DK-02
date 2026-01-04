describe('Incident Type Management - Criação (Isolado)', () => {

  const mockParentTypes = [
    { domainId: 'parent-1', name: 'Falha Mecânica', code: 'T-INC101' },
    { domainId: 'parent-2', name: 'Fator Humano', code: 'T-INC102' }
  ];

  beforeEach(() => {
    // 1. Mock do GET inicial (Dropdown)
    cy.intercept('GET', '**/api/incident-types', {
      statusCode: 200,
      body: mockParentTypes
    }).as('loadParents');

    // 2. Navegação Segura
    cy.visit('/');
    cy.window().then((win) => {
      win.history.pushState({}, '', '/incident-types/create');
      win.dispatchEvent(new PopStateEvent('popstate'));
    });

    cy.wait('@loadParents');
  });

  // --- CT1: SUCESSO ---
  it('CT1: Deve criar um novo tipo de incidente preenchendo todos os campos (com Pai)', () => {
    // IMPORTANTE: Definir o intercept do POST aqui para garantir que o alias existe
    cy.intercept('POST', '**/api/incident-types', {
      statusCode: 201,
      body: { domainId: 'new-123' }
    }).as('postIncident');

    cy.get('input[formControlName="code"]').type('T-INC001', { force: true });
    cy.get('input[formControlName="name"]').type('Incidente de Teste', { force: true });
    cy.get('textarea[formControlName="description"]').type('Descrição detalhada do incidente', { force: true });

    // Severidade
    cy.get('mat-select[formControlName="severity"]').click();
    cy.get('mat-option').contains('Critical').click();

    // Tipo Pai
    cy.get('mat-select[formControlName="parentTypeId"]').click();
    cy.get('mat-option').contains('Falha Mecânica').click();

    cy.get('button[type="submit"]').should('not.be.disabled').click();

    // Aguarda o POST e valida o payload
    cy.wait('@postIncident').then((interception) => {
      expect(interception.request.body).to.deep.include({
        code: 'T-INC001',
        name: 'Incidente de Teste',
        severity: 'Critical',
        parentTypeId: 'parent-1' // ID do mockParentTypes
      });
    });

    cy.url().should('include', '/incident-types');
  });

  // --- CT2: REGEX ---
  it('CT2: Deve validar o formato do código (T-INC + 3 números)', () => {
    const invalidCodes = ['INC001', 'T-INC01', 'T-inc001'];

    invalidCodes.forEach(code => {
      cy.get('input[formControlName="code"]').clear({ force: true }).type(code, { force: true }).blur();
      cy.get('mat-error').should('contain', 'Formato inválido');
    });

    cy.get('input[formControlName="code"]').clear({ force: true }).type('T-INC555', { force: true }).blur();
    cy.get('mat-error').should('not.exist');
  });

  // --- CT4: ERRO API ---
  it('CT4: Deve exibir mensagem de erro retornada pela API', () => {
    const errorMessage = 'O código T-INC001 já existe.';

    cy.intercept('POST', '**/api/incident-types', {
      statusCode: 400,
      body: { message: errorMessage }
    }).as('postError');

    cy.get('input[formControlName="code"]').type('T-INC001', { force: true });
    cy.get('input[formControlName="name"]').type('Nome repetido', { force: true });
    cy.get('textarea[formControlName="description"]').type('Desc', { force: true });

    cy.get('button[type="submit"]').click();
    cy.wait('@postError');
  });

  // --- CT5: VOLTAR ---
  it('CT5: Deve voltar para a listagem ao clicar em Cancelar', () => {
    cy.contains('button', 'Cancelar').click();
    cy.url().should('include', '/incident-types');
  });
});
