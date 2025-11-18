import CryptoList from '../../src/components/CryptoList.vue';
import { IonicVue } from '@ionic/vue';
import type { CryptoTicker } from '../../src/types/crypto';

describe('CryptoList Component', () => {
  const mockCryptoData: CryptoTicker[] = [
    {
      id: '90',
      symbol: 'BTC',
      name: 'Bitcoin',
      rank: 1,
      price_usd: '27604.54'
    },
    {
      id: '80',
      symbol: 'ETH',
      name: 'Ethereum',
      rank: 2,
      price_usd: '1720.54'
    },
    {
      id: '518',
      symbol: 'USDT',
      name: 'Tether',
      rank: 3,
      price_usd: '1.00'
    }
  ];

  it('renders container structure', () => {
    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    cy.get('.container').should('exist');
    cy.get('ion-button').should('exist');
    cy.get('.crypto-card').should('exist');
  });

  it('renders loading state', () => {
    // Intercept with delay to ensure loading state is visible
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: mockCryptoData,
        info: {
          coins_num: 100,
          time: 1704067200
        }
      },
      delay: 1000 // Add delay to see loading state
    }).as('delayedCrypto');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    // Check loading state immediately - use exist instead of visible for Ionic components
    cy.get('ion-spinner', { timeout: 500 }).should('exist');
    
    // Wait for data to load
    cy.wait('@delayedCrypto');
    cy.get('ion-spinner', { timeout: 5000 }).should('not.exist');
  });

  it('displays crypto data when loaded', () => {
    // Intercept API call
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: mockCryptoData,
        info: {
          coins_num: 100,
          time: 1704067200
        }
      }
    }).as('getCrypto');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    // Wait for data to load
    cy.wait('@getCrypto');
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    
    // Check data is displayed
    cy.get('.crypto-row').should('have.length.greaterThan', 0);
    cy.get('.crypto-row').first().should('contain', 'Bitcoin');
    cy.get('.crypto-row').first().should('contain', 'BTC');
    cy.get('.crypto-row').first().should('contain', '1');
  });

  it('displays error message on API failure', () => {
    // Intercept API call to fail
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 500,
      body: { error: 'Internal Server Error' }
    }).as('getCryptoError');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    // Wait for error
    cy.wait('@getCryptoError');
    
    // Wait for loading to finish and error to appear
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    
    // Check error message - use exist for Ionic components with positioning issues
    cy.get('.error-text', { timeout: 10000 }).should('exist');
    cy.contains('Gagal memuat data cryptocurrency', { timeout: 10000 }).should('exist');
  });

  it('refreshes data when refresh button is clicked', () => {
    // First call
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: mockCryptoData,
        info: {
          coins_num: 100,
          time: 1704067200
        }
      }
    }).as('getCryptoInitial');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    cy.wait('@getCryptoInitial');
    
    // Wait for data to load
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    cy.get('.crypto-row', { timeout: 10000 }).should('have.length.greaterThan', 0);
    
    // Second call with different data
    const updatedData = [
      ...mockCryptoData,
      {
        id: '2710',
        symbol: 'BNB',
        name: 'Binance Coin',
        rank: 4,
        price_usd: '255.15'
      }
    ];
    
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: updatedData,
        info: {
          coins_num: 100,
          time: 1704067200
        }
      }
    }).as('getCryptoRefresh');

    // Click refresh button - use force to handle visibility issues
    cy.contains('Refresh').click({ force: true });
    cy.wait('@getCryptoRefresh');
    
    // Should show updated data
    cy.get('.crypto-row', { timeout: 10000 }).should('have.length.greaterThan', 0);
    cy.contains('Binance Coin', { timeout: 10000 }).should('exist');
  });

  it('formats price correctly', () => {
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: [
          {
            id: '90',
            symbol: 'BTC',
            name: 'Bitcoin',
            rank: 1,
            price_usd: '27604.54'
          }
        ],
        info: {
          coins_num: 100,
          time: 1704067200
        }
      }
    }).as('getCrypto');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    cy.wait('@getCrypto');
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    
    // Check price format - should contain $ and formatted number
    cy.get('.price-column strong').first()
      .should('exist')
      .and('contain', '$')
      .invoke('text')
      .then((text) => {
        // Should start with $ (not \$ or backslash)
        expect(text).to.match(/^\$[\d,]+\.?\d*$/);
        // Should not contain backslash
        expect(text).to.not.include('\\');
      });
  });

  it('displays rank, name, symbol, and price correctly', () => {
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: mockCryptoData,
        info: {
          coins_num: 100,
          time: 1704067200
        }
      }
    }).as('getCrypto');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    cy.wait('@getCrypto');
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    
    // Check first row has all required fields
    cy.get('.crypto-row').first().within(() => {
      cy.get('.rank-column').should('exist');
      cy.get('.rank-column strong').should('contain', '1');
      cy.get('.name-column').should('exist');
      cy.get('.name-column small').should('contain', 'Bitcoin');
      cy.get('.name-column strong').should('contain', 'BTC');
      cy.get('.price-column').should('exist');
      cy.get('.price-column strong').should('contain', '$');
    });
  });

  it('handles empty data gracefully', () => {
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: [],
        info: {
          coins_num: 0,
          time: 1704067200
        }
      }
    }).as('emptyCrypto');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    cy.wait('@emptyCrypto');
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    
    // Use exist instead of visible for Ionic components
    cy.get('.crypto-card', { timeout: 10000 }).should('exist');
    cy.get('.crypto-row').should('have.length', 0);
    cy.contains('Data belum tersedia').should('exist');
  });

  it('handles network errors', () => {
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      forceNetworkError: true
    }).as('networkError');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    cy.wait('@networkError', { timeout: 10000 });
    cy.get('ion-spinner', { timeout: 15000 }).should('not.exist');
    
    // Use exist instead of visible for Ionic components with positioning
    cy.get('.error-text', { timeout: 15000 }).should('exist');
    cy.contains('Terjadi kesalahan saat memuat data').should('exist');
  });

  it('displays multiple crypto items correctly', () => {
    cy.intercept('GET', 'https://api.coinlore.net/api/tickers/', {
      statusCode: 200,
      body: {
        data: mockCryptoData,
        info: {
          coins_num: 100,
          time: 1704067200
        }
      }
    }).as('getCrypto');

    cy.mount(CryptoList, {
      global: {
        plugins: [IonicVue]
      }
    });
    
    cy.wait('@getCrypto');
    cy.get('ion-spinner', { timeout: 10000 }).should('not.exist');
    
    // Should have 3 items (limited to 10 in component, but we have 3 in mock)
    cy.get('.crypto-row').should('have.length', 3);
    
    // Each item should have rank, name, symbol, and price
    cy.get('.crypto-row').each(($row) => {
      cy.wrap($row).within(() => {
        cy.get('.rank-column strong').should('exist').and('not.be.empty');
        cy.get('.name-column small').should('exist').and('not.be.empty');
        cy.get('.name-column strong').should('exist').and('not.be.empty');
        cy.get('.price-column strong').should('exist').and('not.be.empty');
      });
    });
  });
});

