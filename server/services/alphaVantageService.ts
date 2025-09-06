interface AlphaVantageResponse {
  'Global Quote'?: {
    '01. symbol': string;
    '02. open': string;
    '03. high': string;
    '04. low': string;
    '05. price': string;
    '06. volume': string;
    '07. latest trading day': string;
    '08. previous close': string;
    '09. change': string;
    '10. change percent': string;
  };
  'Time Series (5min)'?: Record<string, {
    '1. open': string;
    '2. high': string;
    '3. low': string;
    '4. close': string;
    '5. volume': string;
  }>;
  Error?: string;
  Note?: string;
}

interface CryptoResponse {
  'Realtime Currency Exchange Rate'?: {
    '1. From_Currency Code': string;
    '2. From_Currency Name': string;
    '3. To_Currency Code': string;
    '4. To_Currency Name': string;
    '5. Exchange Rate': string;
    '6. Last Refreshed': string;
    '7. Time Zone': string;
    '8. Bid Price': string;
    '9. Ask Price': string;
  };
}

export class AlphaVantageService {
  private apiKey: string;
  private baseUrl = 'https://www.alphavantage.co/query';
  private cache = new Map<string, { data: any; timestamp: number }>();
  private cacheTimeout = 60000; // 1 minute cache

  constructor() {
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || process.env.API_KEY || 'demo';
  }

  private getCachedData(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  private setCachedData(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getQuote(symbol: string): Promise<any> {
    try {
      // Check cache first
      const cacheKey = `quote_${symbol}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      const url = `${this.baseUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.apiKey}`;
      const response = await fetch(url);
      const data: AlphaVantageResponse = await response.json();

      if (data.Error || data.Note) {
        console.warn(`Alpha Vantage API warning for ${symbol}:`, data.Error || data.Note);
        return this.getFallbackData(symbol);
      }

      if (!data['Global Quote']) {
        return this.getFallbackData(symbol);
      }

      const quote = data['Global Quote'];
      const result = {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
        volume: parseFloat(quote['06. volume']),
        high: parseFloat(quote['03. high']),
        low: parseFloat(quote['04. low']),
        open: parseFloat(quote['02. open']),
        previousClose: parseFloat(quote['08. previous close'])
      };

      // Cache the result
      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error(`Error fetching quote for ${symbol}:`, error);
      return this.getFallbackData(symbol);
    }
  }

  async getCryptoQuote(fromSymbol: string, toSymbol: string = 'USD'): Promise<any> {
    try {
      const url = `${this.baseUrl}?function=CURRENCY_EXCHANGE_RATE&from_currency=${fromSymbol}&to_currency=${toSymbol}&apikey=${this.apiKey}`;
      const response = await fetch(url);
      const data: CryptoResponse = await response.json();

      if (!data['Realtime Currency Exchange Rate']) {
        return this.getFallbackCryptoData(fromSymbol);
      }

      const rate = data['Realtime Currency Exchange Rate'];
      return {
        symbol: `${fromSymbol}${toSymbol}`,
        price: parseFloat(rate['5. Exchange Rate']),
        change: 0, // Alpha Vantage doesn't provide change for crypto in this endpoint
        changePercent: 0,
        bidPrice: parseFloat(rate['8. Bid Price']),
        askPrice: parseFloat(rate['9. Ask Price'])
      };
    } catch (error) {
      console.error(`Error fetching crypto quote for ${fromSymbol}:`, error);
      return this.getFallbackCryptoData(fromSymbol);
    }
  }

  async getIntradayData(symbol: string, interval: string = '5min'): Promise<any> {
    try {
      const url = `${this.baseUrl}?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=${interval}&apikey=${this.apiKey}`;
      const response = await fetch(url);
      const data: AlphaVantageResponse = await response.json();

      if (data.Error || data.Note) {
        console.warn(`Alpha Vantage API warning for ${symbol} intraday:`, data.Error || data.Note);
        return this.getFallbackIntradayData(symbol);
      }

      const timeSeries = data['Time Series (5min)'];
      if (!timeSeries) {
        return this.getFallbackIntradayData(symbol);
      }

      // Convert to array format
      const chartData = Object.entries(timeSeries)
        .slice(0, 50) // Last 50 data points
        .map(([timestamp, values]) => ({
          timestamp,
          open: parseFloat(values['1. open']),
          high: parseFloat(values['2. high']),
          low: parseFloat(values['3. low']),
          close: parseFloat(values['4. close']),
          volume: parseFloat(values['5. volume'])
        }))
        .reverse(); // Chronological order

      return chartData;
    } catch (error) {
      console.error(`Error fetching intraday data for ${symbol}:`, error);
      return this.getFallbackIntradayData(symbol);
    }
  }

  private getFallbackData(symbol: string) {
    // Generate realistic fallback data for demo purposes
    const basePrice = this.getBasePriceForSymbol(symbol);
    const changePercent = (Math.random() - 0.5) * 10; // -5% to +5%
    const change = (basePrice * changePercent) / 100;
    
    return {
      symbol,
      price: basePrice + change,
      change,
      changePercent,
      volume: Math.floor(Math.random() * 1000000) + 100000,
      high: basePrice + Math.abs(change) + Math.random() * 50,
      low: basePrice - Math.abs(change) - Math.random() * 50,
      open: basePrice + (Math.random() - 0.5) * 20,
      previousClose: basePrice
    };
  }

  private getFallbackCryptoData(symbol: string) {
    const basePrices: Record<string, number> = {
      'BTC': 65000,
      'ETH': 3200,
      'ADA': 0.45,
      'SOL': 185
    };
    
    const basePrice = basePrices[symbol] || 100;
    const changePercent = (Math.random() - 0.5) * 15; // More volatile for crypto
    const change = (basePrice * changePercent) / 100;
    
    return {
      symbol: `${symbol}USD`,
      price: basePrice + change,
      change,
      changePercent,
      bidPrice: basePrice + change - 0.01,
      askPrice: basePrice + change + 0.01
    };
  }

  private getFallbackIntradayData(symbol: string) {
    const basePrice = this.getBasePriceForSymbol(symbol);
    const data = [];
    let currentPrice = basePrice;
    
    for (let i = 0; i < 50; i++) {
      const variation = (Math.random() - 0.5) * 10;
      const open = currentPrice;
      const close = currentPrice + variation;
      const high = Math.max(open, close) + Math.random() * 5;
      const low = Math.min(open, close) - Math.random() * 5;
      
      data.push({
        timestamp: new Date(Date.now() - (49 - i) * 5 * 60 * 1000).toISOString(),
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 100000) + 10000
      });
      
      currentPrice = close;
    }
    
    return data;
  }

  private getBasePriceForSymbol(symbol: string): number {
    const basePrices: Record<string, number> = {
      'AAPL': 175,
      'GOOGL': 140,
      'MSFT': 340,
      'TSLA': 250,
      'NVDA': 450,
      'META': 320,
      'AMZN': 145,
      'SPY': 425,
      'QQQ': 375,
      'IWM': 195
    };
    
    return basePrices[symbol] || 100;
  }
}

export const alphaVantageService = new AlphaVantageService();
