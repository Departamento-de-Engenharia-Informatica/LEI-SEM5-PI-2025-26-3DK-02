// cypress/e2e/control-panel.cy.ts
describe('Control Panel Component - WORKING TESTS', () => {

  beforeEach(() => {
    // Mock login
    cy.intercept('POST', 'http://localhost:5001/auth/google', {
      statusCode: 200,
      body: {
        access_token: 'fake_admin_token',
        refresh_token: 'fake_refresh_token',
        name: 'Admin User',
        email: 'admin@example.com',
        foto: 'http://photo.jpg',
        role: 'Admin',
        status: 'active'
      }
    }).as('exchange');

    cy.visit('/?code=fake_oauth_code');
    cy.wait('@exchange');

    // Entra no Control Panel
    cy.get('.user-header-box').click();
    cy.get('.user-dropdown a').first().click();
    cy.location('pathname').should('eq', '/controlpanel');
  });

  it('TC1: loads user info successfully', () => {
    cy.intercept('GET', '/api/controlpanel/user-info', {
      statusCode: 200,
      body: {
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'Admin',
        lastLogin: '2025-01-01 10:00'
      }
    }).as('userinfo');

    cy.reload();
    cy.wait('@userinfo');

    cy.contains('Admin User').should('exist');
    cy.contains('admin@example.com').should('exist');
    cy.contains('Administrador').should('exist');

    cy.log('✔ User info loaded');
  });

  it('TC2: loads admin features', () => {
    cy.intercept('GET', '/api/controlpanel/user-info', {
      statusCode: 200,
      body: {
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'Admin',
        lastLogin: '2025-01-01 10:00'
      }
    }).as('userinfo');

    cy.reload();
    cy.wait('@userinfo');

    const adminMenus = [
      'Gestão de Utilizadores',
      'Gestão de Docks',
      'Embarcações',
      'Áreas de Armazenamento',
      'Agentes de Shipping',
      'Recursos Físicos',
      'Notificações de Visitas',
      'Porto 3D'
    ];

    adminMenus.forEach(menu => {
      cy.contains(menu).should('be.visible');
    });

    cy.log('✔ Admin role menus shown correctly');
  });

  it('TC3: user creation form works with valid inputs', () => {
    cy.intercept('GET', '/api/controlpanel/user-info', {
      statusCode: 200,
      body: {
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'Admin',
        lastLogin: '2025-01-01 10:00'
      }
    });

    cy.intercept('POST', '**/api/user/create', {
      statusCode: 200,
      body: { message: 'User created successfully' }
    }).as('create');

    cy.reload();

    cy.get('input[formcontrolname="email"]').type('newuser@example.com');
    cy.get('input[formcontrolname="name"]').type('New User');

    cy.contains('Criar Utilizador').click();

    cy.wait('@create').then(req => {
      expect(req.request.body.email).to.equal('newuser@example.com');
      expect(req.request.body.name).to.equal('New User');
    });

    cy.log('✔ User creation works correctly');
  });

  it('TC4: invalid email shows validation error', () => {
    cy.reload();

    cy.get('input[formcontrolname="email"]').type('not-an-email').blur();
    cy.contains('Email inválido').should('exist');

    cy.log('✔ Email validator works');
  });

  it('TC5: fallback user info applied when API fails', () => {
    cy.intercept('GET', '/api/controlpanel/user-info', {
      forceNetworkError: true
    }).as('userinfo_fail');

    localStorage.setItem('email', 'fallback@example.com');
    localStorage.setItem('name', 'Fallback User');
    localStorage.setItem('role', 'PortOfficer');

    cy.reload();
    cy.wait('@userinfo_fail', { failOnStatusCode: false });

    cy.contains('Fallback User').should('exist');
    cy.contains('fallback@example.com').should('exist');
    cy.contains('Oficial de Porto').should('exist');

    cy.log('✔ Fallback in error works');
  });

  it('TC6: loading flags appear while fetching data', () => {
    cy.intercept('GET', '/api/controlpanel/user-info', (req) => {
      return new Promise(resolve => setTimeout(() => resolve({
        statusCode: 200,
        body: {
          email: 'slow@example.com',
          name: 'Slow User',
          role: 'Admin',
          lastLogin: '2025'
        }
      }), 1200)); // delay artificial
    }).as('slow');

    cy.reload();

    cy.get('.loading-spinner, .loading, .spinner', { timeout: 2000 }).should('exist');

    cy.wait('@slow');

    cy.contains('Slow User').should('exist');

    cy.log('✔ Loading flag works during API delay');
  });
});
