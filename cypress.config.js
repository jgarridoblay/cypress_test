
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://demoqa.com',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    
    // SOLUCIÓN PRINCIPAL PARA CROSS-ORIGIN
    chromeWebSecurity: false,
    modifyObstructiveThirdPartyCode: true,
    
    // Bloquear hosts problemáticos (opcional)
    blockHosts: [
      'googletagmanager.com',
      'google-analytics.com',
      'doubleclick.net'
    ],
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    
    setupNodeEvents(on, config) {
      // SOLO eventos de Node.js van aquí
      // NO pongas 'uncaught:exception' aquí
      
      // Ejemplo de eventos válidos para setupNodeEvents:
      on('task', {
        log(message) {
          console.log(message)
          return null
        }
      })
      
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.name === 'chrome') {
          launchOptions.args.push('--disable-web-security')
          launchOptions.args.push('--disable-features=VizDisplayCompositor')
        }
        return launchOptions
      })
    },
  },
})

