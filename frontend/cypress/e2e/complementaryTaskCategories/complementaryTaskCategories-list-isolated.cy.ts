describe('Category Management - Listagem e Edição (Isolado)', () => {

  const mockCategories = [
    {
      id: 'uuid-1',
      code: 'ABC123',
      name: 'Limpeza de Cais',
      description: 'Limpeza geral pós-operação',
      defaultDuration: '60',
      expectedImpact: 'Nenhum'
    }
  ];

  context('Listagem', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/api/complementary-task-categories', {
        statusCode: 200,
        body: mockCategories
      }).as('getCategories');

      cy.visit('/');
      cy.window().then((win) => {
        win.history.pushState({}, '', '/complementary-task-categories');
        win.dispatchEvent(new PopStateEvent('popstate'));
      });
      cy.wait('@getCategories');
    });

    it('CT1: Deve exibir a lista de categorias corretamente na tabela', () => {
      cy.get('button[matTooltip="Limpar Filtros"]').click({ force: true });
      cy.wait('@getCategories');

      cy.get('table.mat-mdc-table').should('be.visible');
      // Uso de seletor mais genérico para Tr/Row por causa das versões MDC do Material
      cy.get('.mat-mdc-row, tr[mat-row]', { timeout: 10000 }).should('have.length.at.least', 1);
      cy.get('.status-badge').contains('ABC123').should('be.visible');
      cy.contains('b', 'Limpeza de Cais').should('be.visible');
    });

    it('CT2: Deve navegar para a página de criação', () => {
      cy.contains('button', 'Nova Categoria').click({ force: true });
      cy.url().should('include', '/create');
    });

    it('CT3: Deve navegar para a página de criação', () => {


      cy.contains('button', 'Nova Categoria').click({ force: true });

      cy.url().should('include', '/create');

    });

    it('CT5: Deve exibir erro quando a listagem falha', () => {
      cy.intercept('GET', '**/api/complementary-task-categories', { statusCode: 500 }).as('getError');
      cy.get('button[matTooltip="Limpar Filtros"]').click({ force: true });
      cy.wait('@getError');

      cy.get('.error-msg').should('be.visible').and('contain', 'Erro ao carregar categorias.');
    });
  });

  context('Edição (Edit Mode)', () => {
    const editId = 'uuid-1';

    beforeEach(() => {
      // Mock para carregar os dados
      cy.intercept('GET', `**/api/complementary-task-categories/${editId}`, {
        body: mockCategories[0]
      }).as('getCategoryDetail');

      // Mock para o Update
      cy.intercept('PUT', '**/api/complementary-task-categories', {
        statusCode: 200
      }).as('putUpdate');

      cy.visit(`/complementary-task-categories/edit/${editId}`);
      cy.wait('@getCategoryDetail');
    });

    it('CT6: Deve carregar dados e manter o campo Código desativado', () => {
      cy.get('input[formControlName="name"]').should('have.value', 'Limpeza de Cais');
      // Regra do seu componente: this.form.get('code')?.disable()
      cy.get('input[formControlName="code"]').should('be.disabled');
    });

    it('CT7: Deve enviar pedido de atualização com sucesso', () => {
      cy.get('input[formControlName="name"]').clear({ force: true }).type('Limpeza Editada', { force: true });
      cy.get('button[type="submit"]').click();

      cy.wait('@putUpdate').then((interception) => {
        // Valida se o ID foi enviado no payload
        expect(interception.request.body).to.include({
          id: editId,
          name: 'Limpeza Editada'
        });
      });
      cy.url().should('not.include', '/edit');
    });
  });
});
