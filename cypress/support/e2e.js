import './commands'

Cypress.on('uncaught:exception', (err, runnable) => {
  // Ignorar errores comunes de DemoQA
  if (err.message.includes('Script error') || 
      err.message.includes('ResizeObserver') ||
      err.message.includes('NetworkError')) {
    return false
  }
  return true
})
