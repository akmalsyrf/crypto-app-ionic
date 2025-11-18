describe('Crypto App', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('Initial Load & App Structure', () => {
    it('should have proper app structure with ion-app', () => {
      cy.get('ion-app').should('exist');
      cy.get('ion-content').should('exist');
    });

    it('should display refresh button', () => {
      cy.contains('Refresh').should('be.visible');
      cy.get('ion-button').should('exist');
    });
  });

  describe('Data Loading', () => {
    it('should load and display cryptocurrency data', () => {
      cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
        statusCode: 200,
        fixture: 'crypto-response.json'
      }).as('getCryptos');

      cy.contains('Refresh').click();
      cy.wait('@getCryptos');

      // Check that data is displayed
      cy.get('.crypto-row', { timeout: 10000 }).should('have.length.greaterThan', 0);
      cy.get('.crypto-row').first().should('contain', 'Rank');
    });

    it('should show loading state when refreshing', () => {
      cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
        statusCode: 200,
        fixture: 'crypto-response.json',
        delay: 1000
      }).as('getCryptosDelayed');

      cy.contains('Refresh').click();
      cy.get('ion-spinner', { timeout: 500 }).should('exist');
      cy.wait('@getCryptosDelayed');
      cy.get('ion-spinner', { timeout: 5000 }).should('not.exist');
    });
  });

  describe('Data Display', () => {
    beforeEach(() => {
      cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
        statusCode: 200,
        fixture: 'crypto-response.json'
      }).as('getCryptos');
      cy.contains('Refresh').click();
      cy.wait('@getCryptos');
    });

    it('should display rank, name, symbol, and price', () => {
      cy.get('.crypto-row').first().within(() => {
        cy.get('.rank-column').should('exist');
        cy.get('.name-column').should('exist');
        cy.get('.price-column').should('exist');
        cy.contains('Rank').should('exist');
        cy.contains('USD').should('exist');
      });
    });

    it('should format price correctly', () => {
      cy.get('.crypto-row').first().within(() => {
        cy.get('.price-column strong').should('exist');
        cy.get('.price-column strong').invoke('text').then((text) => {
          // Should start with $ (not \$ or backslash)
          expect(text).to.match(/^\$[\d,]+\.?\d*$/);
          // Should not contain backslash
          expect(text).to.not.include('\\');
        });
      });
    });
  });

  describe('Error Handling', () => {
    it('should display error message on API failure', () => {
      cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getCryptosError');

      cy.contains('Refresh').click();
      cy.wait('@getCryptosError');
      cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
      cy.get('.error-text', { timeout: 10000 }).should('exist');
    });

    it('should handle network errors', () => {
      cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
        forceNetworkError: true
      }).as('networkError');

      cy.contains('Refresh').click();
      cy.wait('@networkError', { timeout: 10000 });
      cy.get('ion-spinner', { timeout: 15000 }).should('not.exist');
      cy.get('.error-text', { timeout: 15000 }).should('exist');
    });
  });

  describe('UI/UX', () => {
    it('should have header with primary color toolbar', () => {
      cy.get('ion-header').should('be.visible');
      cy.get('ion-toolbar[color="primary"]').should('be.visible');
      cy.get('ion-title').should('be.visible');
    });

    it('should have container for content', () => {
      cy.get('.container').should('exist');
      cy.get('.container').should('be.visible');
    });

    it('should be responsive on mobile viewport', () => {
      cy.viewport(375, 667);
      cy.get('ion-header').should('be.visible');
      cy.get('ion-button').should('be.visible');
      cy.get('.container').should('be.visible');
      cy.get('.crypto-card').should('exist');
    });

    it('should be responsive on desktop viewport', () => {
      cy.viewport(1280, 720);
      cy.get('ion-header').should('be.visible');
      cy.get('ion-button').should('be.visible');
      cy.get('.container').should('be.visible');
      cy.get('.crypto-card').should('exist');
    });
  });

  describe('Accessibility & Semantics', () => {
    it('should have proper semantic HTML structure', () => {
      cy.get('ion-app').should('exist');
      cy.get('ion-header').should('exist');
      cy.get('ion-content').should('exist');
      cy.get('.container').should('exist');
    });

    it('should have proper list structure with articles', () => {
      cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
        statusCode: 200,
        fixture: 'crypto-response.json'
      }).as('getCryptos');
      
      cy.contains('Refresh').click();
      cy.wait('@getCryptos');
      
      cy.get('article.crypto-row').should('have.length.greaterThan', 0);
      cy.get('.crypto-card').should('exist');
    });
  });
});

