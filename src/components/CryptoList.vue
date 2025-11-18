<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="container">
        <ion-button
          color="primary"
          expand="block"
          :disabled="loading"
          @click="loadData"
        >
          <ion-spinner v-if="loading" name="dots" />
          <span v-else>Refresh</span>
        </ion-button>

        <p v-if="errorMessage" class="error-text">
          {{ errorMessage }}
        </p>

        <div class="crypto-card">
          <template v-if="cryptos.length">
            <article
              v-for="crypto in cryptos"
              :key="crypto.id"
              class="crypto-row"
            >
              <div class="rank-column">
                <small>Rank</small>
                <strong>{{ crypto.rank }}</strong>
              </div>

              <div class="name-column">
                <small>{{ crypto.name }}</small>
                <strong>{{ crypto.symbol }}</strong>
              </div>

              <div class="price-column">
                <small>USD</small>
                <strong>${{ formatPrice(crypto.price_usd) }}</strong>
              </div>
            </article>
          </template>

          <p v-else class="empty-state">
            Data belum tersedia. Tekan tombol Refresh.
          </p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {
  IonButton,
  IonContent,
  IonPage,
  IonSpinner,
} from '@ionic/vue';
import type { CryptoTicker } from '../types/crypto';
import { fetchCryptoTickers } from '../services/cryptoService';

const cryptos = ref<CryptoTicker[]>([]);
const loading = ref(false);
const errorMessage = ref('');

const loadData = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const data = await fetchCryptoTickers();
    cryptos.value = data;
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan saat memuat data.';
  } finally {
    loading.value = false;
  }
};

const formatPrice = (price: string) => {
  const parsed = Number(price);
  if (Number.isNaN(parsed)) {
    return price;
  }

  return parsed.toLocaleString('en-US', {
    minimumFractionDigits: parsed < 1 ? 6 : 2,
    maximumFractionDigits: 6,
  });
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
:host {
  --ion-background-color: #f5f4f7;
}

/* Mobile styles (default) */
.container {
  padding: 16px;
  max-width: 100%;
}

ion-button {
  margin-bottom: 16px;
  border-radius: 12px;
}

.crypto-card {
  background: #fff6d8;
  border-radius: 16px;
  border: 1px solid #e1c87a;
  overflow: hidden;
}

.crypto-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.crypto-row:last-child {
  border-bottom: none;
}

.rank-column,
.name-column,
.price-column {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.rank-column strong {
  font-size: 1.25rem;
}

.name-column small {
  color: #6c6c6c;
}

.price-column strong {
  font-size: 1rem;
}

.error-text {
  color: #c0392b;
  text-align: center;
  margin-bottom: 12px;
}

.empty-state {
  text-align: center;
  padding: 32px 16px;
  color: #777;
}

/* Desktop styles */
@media (min-width: 768px) {
  .container {
    padding: 24px;
    max-width: 1200px;
    margin: 0 auto;
  }

  ion-button {
    margin-bottom: 20px;
    font-size: 1.1rem;
    height: 48px;
    max-width: 300px;
    margin-left: auto;
    margin-right: auto;
  }

  .crypto-card {
    border-radius: 20px;
  }

  .crypto-row {
    gap: 16px;
    padding: 16px 24px;
  }

  .rank-column strong {
    font-size: 1.5rem;
  }

  .name-column small {
    font-size: 0.95rem;
  }

  .name-column strong {
    font-size: 1.3rem;
  }

  .price-column strong {
    font-size: 1.2rem;
  }

  .error-text {
    font-size: 1.1rem;
    margin-bottom: 16px;
  }

  .empty-state {
    font-size: 1.1rem;
    padding: 40px 24px;
  }
}

/* Large desktop styles */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
  }

  ion-button {
    height: 56px;
    font-size: 1.2rem;
    margin-bottom: 24px;
    max-width: 400px;
  }

  .crypto-row {
    gap: 24px;
    padding: 20px 32px;
  }

  .rank-column strong {
    font-size: 1.75rem;
  }

  .name-column small {
    font-size: 1rem;
  }

  .name-column strong {
    font-size: 1.5rem;
  }

  .price-column strong {
    font-size: 1.4rem;
  }
}
</style>

