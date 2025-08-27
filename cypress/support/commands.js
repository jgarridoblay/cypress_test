// Comando personalizado para DemoQA
Cypress.Commands.add('visitDemoQA', (path = '/') => {
  cy.visit(path, {
    failOnStatusCode: false,
    timeout: 15000
  })
  cy.get('body').should('be.visible')
  cy.wait(1000)
})
