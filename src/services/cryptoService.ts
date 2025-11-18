import type { CoinLoreResponse, CryptoTicker } from '../types/crypto';

const API_URL = 'https://api.coinlore.net/api/tickers/';

export const fetchCryptoTickers = async (): Promise<CryptoTicker[]> => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Gagal memuat data cryptocurrency');
  }

  const data = (await response.json()) as CoinLoreResponse;
  console.log('data.data', data.data);
  return data.data;
};

