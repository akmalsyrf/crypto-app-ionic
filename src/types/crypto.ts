export interface CryptoTicker {
  id: string;
  symbol: string;
  name: string;
  rank: number;
  price_usd: string;
}

export interface CoinLoreResponse {
  data: CryptoTicker[];
  info: {
    coins_num: number;
    time: number;
  };
}

