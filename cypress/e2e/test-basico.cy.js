describe('Test Básico DemoQA', () => {
  it('Debe cargar la página de perfil', () => {
    cy.visitDemoQA('/profile')
    cy.title().should('exist')
    cy.get('body').should('contain.text', 'Profile')
  })
})
