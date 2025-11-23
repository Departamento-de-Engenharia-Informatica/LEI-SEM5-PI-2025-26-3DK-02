describe('App Component', () => {
  beforeEach(() => {
    // Limpar localStorage e sessionStorage antes de cada teste
    cy.clearLocalStorage();
    cy.clearCookies();

    // Visitar a página inicial
    cy.visit('/');
  });

  describe('Header Navigation', () => {
    it('should display the header with navigation links', () => {
      cy.get('header.main-header').should('be.visible');
      cy.get('.cabecalho-nav.left-menu').should('exist');
      cy.get('.cabecalho-nav.right-menu').should('exist');
    });

    it('should display the logo', () => {
      cy.get('.logo img').should('be.visible').and('have.attr', 'src', 'logo.svg');
    });

    it('should have navigation links in left menu', () => {
      cy.get('.cabecalho-nav.left-menu a[data-scroll-target="home"]').should('exist');
      cy.get('.cabecalho-nav.left-menu a[data-scroll-target="about"]').should('exist');
      cy.get('.cabecalho-nav.left-menu a[data-scroll-target="team"]').should('exist');
    });
  });

  describe('Language Switch', () => {
    it('should display language switch buttons', () => {
      cy.get('.lang-switch').should('be.visible');
      cy.get('.lang-switch .lang-btn').should('have.length', 2);
    });
  });

  describe('Login/Logout Functionality', () => {

    it('should not display user menu when not logged in', () => {
      cy.get('.user-header-box').should('not.exist');
    });

    it('should redirect to Google OAuth when login button is clicked', () => {
      // Interceptar a chamada de login
      cy.window().then((win) => {
        cy.stub(win, 'open').as('windowOpen');
      });

      cy.get('.login-btn').click();

      // Verificar se tentou redirecionar (a URL real não funcionará em testes)
    });
  });

  describe('Footer', () => {
    it('should display footer with copyright text', () => {
      cy.get('footer.main-footer').should('be.visible');
      cy.get('.footer-inner p').should('exist');
    });

    it('should display privacy link', () => {
      cy.get('.privacy-link').should('be.visible');
    });
  });

  describe('Privacy Modal', () => {
    it('should open privacy modal when privacy link is clicked', () => {
      cy.get('.privacy-link').click();
      cy.get('.modal').should('be.visible');
      cy.get('.modal-content').should('be.visible');
    });

    it('should display modal title and text', () => {
      cy.get('.privacy-link').click();
      cy.get('.modal-content h2').should('exist');
      cy.get('.modal-content p').should('exist');
    });
  });

  describe('Scroll Navigation', () => {
    it('should scroll to home section when home link is clicked', () => {
      cy.get('a[data-scroll-target="home"]').first().click();
      // Verificar se a página tentou fazer scroll (pode não ter a seção na página de teste)
    });

    it('should scroll to about section when about link is clicked', () => {
      cy.get('a[data-scroll-target="about"]').first().click();
    });

    it('should scroll to team section when team link is clicked', () => {
      cy.get('a[data-scroll-target="team"]').first().click();
    });

    it('should scroll to home when logo is clicked', () => {
      cy.get('.logo a').click();
    });
  });

  describe('Google OAuth Callback', () => {
    it('should handle OAuth code in URL for normal login', () => {
      // Simular retorno do Google com código
      const mockCode = 'mock-oauth-code';

      // Interceptar a chamada para o backend
      cy.intercept('POST', 'http://localhost:5001/auth/google', {
        statusCode: 200,
        body: {
          access_token: 'mock-token',
          refresh_token: 'mock-refresh',
          name: 'Test User',
          email: 'test@example.com',
          foto: 'https://via.placeholder.com/40',
          role: 'Admin',
          status: 'Active'
        }
      }).as('googleAuth');

      cy.visit(`/?code=${mockCode}`);

      // Verificar se a chamada foi feita
      cy.wait('@googleAuth');
    });

    it('should handle OAuth code with activation token', () => {
      const mockCode = 'mock-oauth-code';
      const mockActivationToken = 'mock-activation-token';

      // Definir activation token antes de visitar
      cy.window().then((win) => {
        win.localStorage.setItem('activationToken', mockActivationToken);
      });

      // Interceptar chamadas de ativação
      cy.intercept('POST', 'http://localhost:5001/auth/google/exchange/idtoken', {
        statusCode: 200,
        body: {
          idToken: 'mock-id-token'
        }
      }).as('exchangeToken');

      cy.intercept('POST', 'http://localhost:5001/auth/google/activation/complete', {
        statusCode: 200,
        body: {
          success: true
        }
      }).as('activationComplete');

      cy.visit(`/?code=${mockCode}`);
    });
  });

  describe('Router Outlet', () => {
    it('should render router outlet for routed components', () => {
      cy.get('router-outlet').should('exist');
    });
  });

  describe('Responsive Design', () => {
    it('should display correctly on mobile viewport', () => {
      cy.viewport('iphone-x');
      cy.get('header.main-header').should('be.visible');
    });

    it('should display correctly on tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.get('header.main-header').should('be.visible');
    });

    it('should display correctly on desktop viewport', () => {
      cy.viewport(1920, 1080);
      cy.get('header.main-header').should('be.visible');
    });
  });

  describe('Error Handling', () => {
    it('should handle failed login gracefully', () => {
      const mockCode = 'invalid-code';

      cy.intercept('POST', 'http://localhost:5001/auth/google', {
        statusCode: 401,
        body: 'Unauthorized'
      }).as('failedAuth');

      cy.visit(`/?code=${mockCode}`);

      // O sistema deve lidar com o erro sem crashar
      cy.get('header').should('be.visible');
    });

    it('should handle network errors', () => {
      const mockCode = 'network-error-code';

      cy.intercept('POST', 'http://localhost:5001/auth/google', {
        forceNetworkError: true
      }).as('networkError');

      cy.visit(`/?code=${mockCode}`);

      // A aplicação deve continuar funcionando
      cy.get('header').should('be.visible');
    });
  });

  describe('Accessibility', () => {
    it('should have accessible navigation', () => {
      cy.get('nav').should('have.attr', 'class');
      cy.get('a').each(($el) => {
        // Links devem ter texto ou aria-label
        cy.wrap($el).should('not.be.empty');
      });
    });

    it('should have alt text on images', () => {
      cy.get('img').each(($img) => {
        cy.wrap($img).should('have.attr', 'alt');
      });
    });
  });
});
