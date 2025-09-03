export interface TokenData {
  tokenId: string;
  chainId: string;
  chainIconUrl: string;
  chainName: string;
  contractAddress: string;
  name: string;
  symbol: string;
  iconUrl: string;
  price: string;
  percentChange24h: string;
  volume24h: string;
  marketCap: string;
  fdv: string;
  liquidity: string;
  totalSupply: string;
  circulatingSupply: string;
  holders: string;
  decimals: number;
  listingCex: boolean;
  hotTag: boolean;
  cexCoinName: string;
  canTransfer: boolean;
  denomination: number;
  offline: boolean;
  tradeDecimal: number;
  alphaId: string;
  offsell: boolean;
  priceHigh24h: string;
  priceLow24h: string;
  count24h: string;
  onlineTge: boolean;
  onlineAirdrop: boolean;
  score: number;
  cexOffDisplay: boolean;
  stockState: boolean;
  listingTime: number;
  mulPoint: number;
}

export interface ApiResponse {
  code: string;
  message: string | null;
  messageDetail: string | null;
  data: TokenData[];
  success: boolean;
}

export interface KlineData {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
  quoteAssetVolume: string;
  count: number;
}

export interface KlineResponse {
  code: string;
  message: string | null;
  messageDetail: string | null;
  data: KlineData[];
  success: boolean;
}

export async function fetchTokenList(): Promise<TokenData[]> {
  try {
    const response = await fetch('https://www.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/cex/alpha/all/token/list');
    const data: ApiResponse = await response.json();
    
    if (data.success && data.data) {
      return data.data;
    }
    throw new Error('Failed to fetch token data');
  } catch (error) {
    console.error('Error fetching token list:', error);
    return [];
  }
}

export async function fetchKlineData(symbol: string, interval: string = '1h'): Promise<KlineData[]> {
  try {
    const endTime = Date.now();
    const startTime = endTime - (7 * 24 * 60 * 60 * 1000); // 7 days ago
    
    const url = `https://www.binance.com/bapi/defi/v1/public/alpha-trade/klines?symbol=${symbol}&interval=${interval}&startTime=${startTime}&endTime=${endTime}&limit=1500`;
    
    const response = await fetch(url);
    const data: KlineResponse = await response.json();
    
    if (data.success && data.data) {
      return data.data;
    }
    throw new Error('Failed to fetch kline data');
  } catch (error) {
    console.error('Error fetching kline data:', error);
    return [];
  }
}