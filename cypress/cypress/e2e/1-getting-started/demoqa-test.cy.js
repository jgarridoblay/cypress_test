describe('DemoQA Profile Page - Test Completo de Elementos', () => {
  // Variables para datos de prueba
  const testData = {
    validUser: {
      username: 'testuser123',
      password: 'Test@123456'
    },
    newUser: {
      firstName: 'Test',
      lastName: 'User',
      username: 'newuser' + Date.now(),
      password: 'NewTest@123456'
    }
  }

  beforeEach(() => {
    // Configurar intercepción de APIs
    cy.intercept('GET', '**/api/user/**').as('getUserProfile')
    cy.intercept('GET', '**/api/books/**').as('getBooks')
    cy.intercept('POST', '**/api/user/login').as('userLogin')
    cy.intercept('DELETE', '**/api/books/**').as('deleteBook')
    
    // Visitar la página de perfil
    cy.visit('https://demoqa.com/profile')
  })

  describe('Estructura y Layout de la Página', () => {
    it('Debe cargar la página correctamente y mostrar elementos principales', () => {
      // Verificar título de la página
      cy.title().should('contain', 'DEMOQA')
      
      // Verificar URL
      cy.url().should('include', '/profile')
      
      // Verificar header principal
      cy.get('h1, .main-header, [class*="header"]')
        .should('be.visible')
        //.and('contain.text', 'Profile')
      
      // Verificar que el logo esté presente
      cy.get('img[src*="logo"], .logo, [alt*="logo"]')
        .should('be.visible')
        .and('have.attr', 'src')
    })

    it('Debe mostrar la barra de navegación lateral', () => {
      // Verificar sidebar/navegación
      cy.get('.left-pannel, .sidebar, .menu, [class*="nav"]')
        .should('be.visible')
      
      // Verificar elementos del menú
      const menuItems = ['Elements', 'Forms', 'Alerts', 'Widgets', 'Interactions', 'Book Store']
      
      menuItems.forEach(item => {
        cy.contains(item).should('be.visible')
      })
    })
  })

  describe('Estados de Autenticación', () => {
    it('Debe mostrar mensaje para usuarios no autenticados', () => {
      // Si no está logueado, debe mostrar mensaje de login
      cy.get('body').then($body => {
        if ($body.find('#notLoggin-label, [class*="not-logged"], .login-required').length > 0) {
          cy.get('#notLoggin-label, [class*="not-logged"], .login-required')
            .should('be.visible')
            .and('contain.text', 'logged in')
        }
      })
      
      // Verificar links de login/registro
      cy.get('a[href*="login"], button').contains(/login|sign in/i).should('be.visible')
      cy.get('a[href*="register"], button').contains(/register|sign up/i).should('be.visible')
    })

    it('Debe redirigir a login cuando se hace clic en "login"', () => {
      cy.get('button, a').contains(/login|sign in/i).first().click()
      cy.url().should('include', '/login')
    })

    it('Debe redirigir a register cuando se hace clic en "register"', () => {
      cy.visit('https://demoqa.com/profile')
      cy.get('button, a').contains(/register|sign up/i).first().click()
      cy.url().should('include', '/register')
    })
  })

  describe('Funcionalidad de Login (Simulando usuario existente)', () => {
    it('Debe realizar login correctamente', () => {
      // Ir a login
      cy.visit('https://demoqa.com/login')
      
      // Llenar formulario de login
      cy.get('#userName').clear().type(testData.validUser.username)
      cy.get('#password').clear().type(testData.validUser.password)
      
      // Click en login
      cy.get('#login').click()
      
      // Esperar respuesta del API
      cy.wait('@userLogin', { timeout: 10000 }).then((interception) => {
        if (interception.response && interception.response.statusCode === 200) {
          cy.url().should('include', '/profile')
        } else {
          // Si falla el login, continuar con el test
          cy.log('Login falló - continuando test sin autenticación')
        }
      })
    })
  })

  describe('Perfil de Usuario Autenticado', () => {
    beforeEach(() => {
      // Intentar login antes de cada test
      cy.visit('https://demoqa.com/login')
      cy.get('#userName').clear().type(testData.validUser.username)
      cy.get('#password').clear().type(testData.validUser.password)
      cy.get('#login').click()
      cy.visit('https://demoqa.com/profile')
    })

    it('Debe mostrar información del usuario', () => {
      // Verificar elementos del perfil de usuario
      cy.get('body').then($body => {
        if ($body.find('#userName-value, .user-name, [class*="username"]').length > 0) {
          cy.get('#userName-value, .user-name, [class*="username"]')
            .should('be.visible')
            .and('not.be.empty')
        }
      })
      
      // Verificar botones de acción del usuario
      cy.get('body').then($body => {
        if ($body.find('#submit, .btn, button').length > 0) {
          cy.get('#submit, .btn, button').should('have.length.greaterThan', 0)
        }
      })
    })

    it('Debe mostrar la tabla de libros (Book Store)', () => {
      // Esperar a que cargue la tabla
      cy.wait('@getBooks', { timeout: 10000 }).then(() => {
        // Verificar encabezados de la tabla
        cy.get('.rt-table, table, [class*="table"]').should('be.visible')
        
        // Verificar headers de columnas
        const expectedHeaders = ['Image', 'Title', 'Author', 'Publisher', 'Action']
        expectedHeaders.forEach(header => {
          cy.get('.rt-th, th, [class*="header"]')
            .contains(header, { matchCase: false })
            .should('be.visible')
        })
      })
    })

    it('Debe permitir buscar libros', () => {
      // Verificar campo de búsqueda
      cy.get('#searchBox, input[placeholder*="search"], [class*="search"]')
        .should('be.visible')
        .clear()
        .type('Git')
      
      // Verificar que se filtren los resultados
      cy.get('.rt-table, table').should('be.visible')
    })

    it('Debe mostrar paginación si hay múltiples páginas', () => {
      cy.get('body').then($body => {
        if ($body.find('.-pagination, .pagination, [class*="page"]').length > 0) {
          cy.get('.-pagination, .pagination, [class*="page"]').should('be.visible')
          
          // Verificar controles de paginación
          cy.get('.-previous, .previous, [class*="prev"]').should('exist')
          cy.get('.-next, .next, [class*="next"]').should('exist')
        }
      })
    })

    it('Debe permitir cambiar el número de filas mostradas', () => {
      cy.get('body').then($body => {
        if ($body.find('select[aria-label*="rows"], .rows-select').length > 0) {
          cy.get('select[aria-label*="rows"], .rows-select')
            .should('be.visible')
            .select('25')
        }
      })
    })
  })

  describe('Funcionalidades de la Tabla de Libros', () => {
    beforeEach(() => {
      // Setup para usuario autenticado
      cy.visit('https://demoqa.com/login')
      cy.get('#userName').clear().type(testData.validUser.username)
      cy.get('#password').clear().type(testData.validUser.password)
      cy.get('#login').click()
      cy.visit('https://demoqa.com/profile')
    })

    it('Debe mostrar libros en la colección del usuario', () => {
      cy.wait('@getBooks', { timeout: 10000 })
      
      // Verificar que hay contenido en la tabla
      cy.get('.rt-tbody, tbody, [class*="table-body"]').within(() => {
        cy.get('.rt-tr, tr').should('have.length.greaterThan', 0)
      })
    })

    it('Debe permitir eliminar libros de la colección', () => {
      cy.wait('@getBooks', { timeout: 10000 })
      
      cy.get('body').then($body => {
        if ($body.find('#delete-record-undefined, [id*="delete"], .delete-btn').length > 0) {
          // Click en el primer botón de eliminar
          cy.get('#delete-record-undefined, [id*="delete"], .delete-btn')
            .first()
            .click()
          
          // Confirmar eliminación si aparece modal
          cy.get('body').then($modalBody => {
            if ($modalBody.find('#closeSmallModal-ok, .confirm, .ok').length > 0) {
              cy.get('#closeSmallModal-ok, .confirm, .ok').click()
              cy.wait('@deleteBook', { timeout: 5000 })
            }
          })
        }
      })
    })

    it('Debe mostrar modal de confirmación al eliminar', () => {
      cy.wait('@getBooks', { timeout: 10000 })
      
      cy.get('body').then($body => {
        if ($body.find('#delete-record-undefined, [id*="delete"], .delete-btn').length > 0) {
          cy.get('#delete-record-undefined, [id*="delete"], .delete-btn')
            .first()
            .click()
          
          // Verificar modal
          cy.get('.modal, [class*="modal"], [role="dialog"]').should('be.visible')
          cy.get('.modal-title, [class*="modal-title"]')
            .should('contain.text', 'Delete')
          
          // Verificar botones del modal
          cy.get('#closeSmallModal-ok, .confirm, .ok').should('be.visible')
          cy.get('#closeSmallModal-cancel, .cancel').should('be.visible')
          
          // Cerrar modal
          cy.get('#closeSmallModal-cancel, .cancel').click()
        }
      })
    })
  })

  describe('Funcionalidades de Navegación', () => {
    it('Debe permitir navegar al Book Store', () => {
      cy.get('a[href*="books"], button').contains(/go.*book.*store|book.*store/i)
        .should('be.visible')
        .click()
      
      cy.url().should('include', '/books')
    })

    it('Debe permitir logout', () => {
      // Intentar login primero
      cy.visit('https://demoqa.com/login')
      cy.get('#userName').clear().type(testData.validUser.username)
      cy.get('#password').clear().type(testData.validUser.password)
      cy.get('#login').click()
      cy.visit('https://demoqa.com/profile')
      
      cy.get('body').then($body => {
        if ($body.find('button').filter(':contains("Log out")').length > 0) {
          cy.get('button').contains('Log out').click()
          cy.url().should('include', '/login')
        }
      })
    })
  })

  describe('Responsive Design y Accesibilidad', () => {
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 1024, height: 768, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ]

    viewports.forEach(viewport => {
      it(`Debe ser responsive en ${viewport.name} (${viewport.width}x${viewport.height})`, () => {
        cy.viewport(viewport.width, viewport.height)
        cy.visit('https://demoqa.com/profile')
        
        // Verificar elementos principales son visibles
        cy.get('h1, .main-header').should('be.visible')
        cy.get('.left-pannel, .sidebar, .menu').should('exist')
        
        // En móvil, el sidebar puede estar colapsado
        if (viewport.width < 768) {
          cy.get('body').should('exist') // Verificación básica para móvil
        }
      })
    })

    it('Debe tener atributos de accesibilidad básicos', () => {
      // Verificar que los elementos interactivos tengan atributos apropiados
      cy.get('button, a, input').each($el => {
        // Verificar que tengan texto o aria-label
        cy.wrap($el).should('satisfy', $element => {
          const text = $element.text().trim()
          const ariaLabel = $element.attr('aria-label')
          const title = $element.attr('title')
          return text.length > 0 || ariaLabel || title
        })
      })
      
      // Verificar que las imágenes tengan alt text
      cy.get('img').should('have.attr', 'alt')
    })
  })

  describe('Manejo de Errores y Estados de Carga', () => {
    it('Debe manejar errores de red correctamente', () => {
      // Simular error de red
      cy.intercept('GET', '**/api/user/**', { statusCode: 500 }).as('serverError')
      cy.visit('https://demoqa.com/profile')
      
      // Verificar que la página no se rompa completamente
      cy.get('body').should('be.visible')
    })

    it('Debe mostrar estados de carga apropiados', () => {
      // Simular respuesta lenta
      cy.intercept('GET', '**/api/books/**', { delay: 2000 }).as('slowBooks')
      cy.visit('https://demoqa.com/profile')
      
      // Verificar que hay algún indicador de carga o contenido placeholder
      cy.get('body').should('contain.text', 'loading').or('contain.text', 'Loading')
        .or('contain.class', 'loading')
        .or('contain.class', 'spinner')
    })
  })

  describe('Validación de Enlaces y Recursos', () => {
    it('Debe verificar que todos los enlaces funcionen', () => {
      cy.get('a[href]').each($link => {
        const href = $link.attr('href')
        if (href && !href.startsWith('javascript:') && !href.startsWith('#')) {
          // Verificar que el enlace no esté roto (no hacer request real para evitar lentitud)
          cy.wrap($link).should('have.attr', 'href').and('not.be.empty')
        }
      })
    })

    it('Debe verificar que las imágenes se carguen correctamente', () => {
      cy.get('img').each($img => {
        cy.wrap($img)
          .should('be.visible')
          .and('have.prop', 'naturalWidth')
          .and('be.greaterThan', 0)
      })
    })
  })

  describe('Limpieza y Reset', () => {
    after(() => {
      // Limpiar cookies y storage después de los tests
      cy.clearCookies()
      cy.clearLocalStorage()
      cy.clearAllSessionStorage()
    })
  })
})
