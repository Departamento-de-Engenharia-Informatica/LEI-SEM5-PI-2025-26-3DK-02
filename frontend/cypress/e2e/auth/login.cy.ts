describe('OAuth2 Authentication and Role-based Access', () => {

  it('Completes login exchange and stores tokens in localStorage', () => {
    cy.intercept('POST', 'http://localhost:5001/auth/google', {
      statusCode: 200,
      body: {
        access_token: 'fake_access_token',
        refresh_token: 'fake_refresh_token',
        name: 'John Doe',
        email: 'john@example.com',
        foto: 'http://photo.jpg',
        role: 'Admin',
        status: 'active'
      }
    }).as('exchange');

    cy.visit('/?code=fake_oauth_code');
    cy.wait('@exchange', { timeout: 10000 });

    cy.window().then((win) => {
      expect(win.localStorage.getItem('accessToken')).to.eq('fake_access_token');
      expect(win.localStorage.getItem('refreshToken')).to.eq('fake_refresh_token');
      expect(win.localStorage.getItem('email')).to.eq('john@example.com');
      expect(win.localStorage.getItem('role')).to.eq('Admin');
    });

    cy.get('.user-header-box').should('be.visible');
    cy.get('.username').should('contain.text', 'John Doe');
  });


  it('Shows Control Panel link when the user finish the login', () => {
    cy.visit('/');

    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'fake_token');
      win.localStorage.setItem('userName', 'John Doe');
      win.localStorage.setItem('role', 'Admin');
    });

    cy.reload();

    cy.get('.user-header-box').should('be.visible').click();

    cy.get('.user-dropdown').should('exist').and('be.visible');

    // Clica no primeiro link do dropdown (que é Control Panel)
    cy.get('.user-dropdown a').first().should('be.visible').click();

    cy.location('pathname').should('eq', '/controlpanel');
  });



  it('Blocks access and shows error message when user has no role', () => {
    cy.intercept('POST', 'http://localhost:5001/auth/google', {
      statusCode: 200,
      body: {
        access_token: 'token',
        refresh_token: 'refresh',
        name: 'John Doe',
        email: 'john@example.com',
        foto: '',
        role: '',
        status: 'deactivated'
      }
    }).as('exchange');

    cy.on('window:alert', (text) => {
      expect(text).to.match(/login failed/i);
    });

    cy.visit('/?code=fake');
    cy.wait('@exchange');
  });

  it('Blocks access and shows error message when user is inactive', () => {
    cy.intercept('POST', 'http://localhost:5001/auth/google', {
      statusCode: 200,
      body: {
        access_token: 'token',
        refresh_token: 'refresh',
        name: 'John Doe',
        email: 'john@example.com',
        foto: '',
        role: 'Admin',
        status: 'inactive'
      }
    }).as('exchange');

    cy.on('window:alert', (text) => {
      expect(text).to.match(/login failed/i);
    });

    cy.visit('/?code=fake');
    cy.wait('@exchange');
  });

});
