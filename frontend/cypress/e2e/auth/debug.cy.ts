// cypress/e2e/auth/debug.cy.ts
describe('DEBUG - Control Panel Access', () => {

  it('Debug: Check what happens when visiting control panel', () => {
    // 1. Setup admin user
    cy.visit('/');
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'fake_admin_token');
      win.localStorage.setItem('userName', 'Admin User');
      win.localStorage.setItem('role', 'Admin');
      win.localStorage.setItem('email', 'admin@example.com');
    });

    // 2. Visita o control panel
    cy.visit('/controlpanel');

    // 3. Tira screenshot para ver o que aparece
    cy.screenshot('debug-control-panel');

    // 4. Verifica elementos básicos da página
    cy.get('body').then(($body) => {
      // Verifica se está na página correta
      const currentUrl = cy.url();
      console.log('Current URL:', currentUrl);

      // Verifica se há algum texto na página
      if ($body.text().includes('Control Panel')) {
        console.log('✅ Control Panel text found');
      } else if ($body.text().includes('Login')) {
        console.log('❌ Redirected to login page');
      } else if ($body.text().includes('Error')) {
        console.log('❌ Error page shown');
      } else {
        console.log('❓ Unknown page content:', $body.text().substring(0, 200));
      }

      // Verifica elementos específicos
      const elements = [
        '.control-panel-container',
        'app-controlpanel',
        'app-root',
        'h1',
        '.admin-section',
        'app-admin-functions',
        '#email',
        '.users-table'
      ];

      elements.forEach(selector => {
        if ($body.find(selector).length > 0) {
          console.log(`✅ Found: ${selector}`);
        } else {
          console.log(`❌ Not found: ${selector}`);
        }
      });
    });

    // 5. Verifica se há erros na consola
    cy.on('window:console', (msg) => {
      if (msg.type() === 'error') {
        console.log('Browser Error:', msg.text());
      }
    });
  });

  it('Debug: Check if APIs are being called', () => {
    // Mock todas as APIs possíveis
    cy.intercept('GET', '**/api/user/users').as('getUsers');
    cy.intercept('GET', '**/api/controlpanel/user-info').as('getUserInfo');
    cy.intercept('GET', '**/api/controlpanel/role-features').as('getRoleFeatures');

    cy.visit('/');
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'fake_admin_token');
      win.localStorage.setItem('role', 'Admin');
    });

    cy.visit('/controlpanel');

    // Aguarda um pouco e verifica se APIs foram chamadas
    cy.wait(3000).then(() => {
      console.log('Checking API calls...');
    });

    // Tenta verificar se alguma API foi chamada
    cy.get('@getUsers.all').then((interceptions) => {
      console.log('GET Users calls:', interceptions.length);
    });

    cy.get('@getUserInfo.all').then((interceptions) => {
      console.log('GET User Info calls:', interceptions.length);
    });
  });
});
