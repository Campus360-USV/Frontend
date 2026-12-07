describe('Campus360 – teste E2E profesor, echipamente speciale și calendar', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.get('input[type="email"]').type('profesor@usv.ro')
    cy.get('input[type="password"]').type('profesor123')
    cy.contains('button', 'Autentificare').click()
    cy.url().should('include', '/laboratoare')
  })

  it('profesorul caută laboratorul A104 și vede echipamentele speciale în detalii', () => {
    cy.contains('Profesor').should('be.visible')
    cy.contains(/administrare/i).should('not.exist')

    // Caută laboratorul A104
    cy.get('.search input').type('A104')
    cy.get('.lab-row').should('have.length', 1)
    cy.contains('.lab-row', 'A104 - Electronică').click()

    // Verifică pagina de detalii laborator
    cy.url().should('match', /\/laboratoare\/\d+/)
    cy.contains('h1', 'A104 - Electronică').should('be.visible')
    cy.contains('Corp A, parter').should('be.visible')
    cy.contains('Osciloscop').should('be.visible')
    cy.contains('.state', 'special').should('be.visible')
    cy.contains('Rezervare nouă').should('be.visible')
  })

  it('profesorul filtrează echipamentele speciale pe pagina Echipamente', () => {
    cy.contains('nav a', 'Echipamente').click()
    cy.url().should('include', '/echipamente')

    // Filtrare pe tab-ul Speciale
    cy.contains('.tabs button', 'Speciale').click()
    cy.contains('tbody tr', 'Osciloscop').should('be.visible')
    cy.contains('tbody tr', 'Videoproiector').should('not.exist')
  })

  it('profesorul filtrează calendarul pe A104 și comută între Săptămână și Zi', () => {
    cy.intercept('GET', '**/api/rezervari/ocupate*').as('intervaleOcupate')

    cy.contains('nav a', 'Calendar').click()
    cy.url().should('include', '/calendar')

    // Vederea implicită: Săptămână (Ora + 5 zile lucrătoare = 6 antete)
    cy.get('.calendar-head').should('have.length', 6)

    // Selectează laboratorul A104 - Electronică și verifică apelul API
    cy.get('.calendar-toolbar select').eq(0).select('A104 - Electronică')
    cy.wait('@intervaleOcupate').its('response.statusCode').should('eq', 200)

    // Comută în vederea „Zi” (Ora + 1 zi = 2 antete)
    cy.get('.calendar-toolbar select').eq(1).select('Zi')
    cy.get('.calendar-head').should('have.length', 2)
  })
})
