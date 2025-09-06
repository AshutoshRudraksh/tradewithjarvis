import { alphaVantageService } from './alphaVantageService';
import { polygonService } from './polygonService';

export interface UnifiedQuoteData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp?: number;
  source: 'polygon' | 'alpha_vantage' | 'fallback';
  lastUpdated: string;
}

export interface UnifiedTickerInfo {
  symbol: string;
  name: string;
  exchange?: string;
  market?: string;
  type?: string;
  currency?: string;
  marketCap?: number;
  source: 'polygon' | 'alpha_vantage' | 'fallback';
}

export interface ProviderStatus {
  polygon: {
    available: boolean;
    rateLimitStatus: {
      requestsInWindow: number;
      maxRequests: number;
      timeWindow: number;
    };
    lastError?: string;
  };
  alphaVantage: {
    available: boolean;
    requestsToday?: number;
    maxRequestsPerDay?: number;
    lastError?: string;
  };
}

export class MarketDataAggregator {
  private providerStatus: ProviderStatus = {
    polygon: {
      available: true,
      rateLimitStatus: { requestsInWindow: 0, maxRequests: 5, timeWindow: 60000 }
    },
    alphaVantage: {
      available: true,
      requestsToday: 0,
      maxRequestsPerDay: 25
    }
  };

  constructor() {
    // Initialize provider status
    this.updateProviderStatus();
  }

  private updateProviderStatus(): void {
    try {
      // Update Polygon status
      this.providerStatus.polygon.rateLimitStatus = polygonService.getRateLimitStatus();
      this.providerStatus.polygon.available = true;
    } catch (error) {
      this.providerStatus.polygon.available = false;
      this.providerStatus.polygon.lastError = error instanceof Error ? error.message : 'Unknown error';
    }
  }

  private normalizePolygonQuote(data: any): UnifiedQuoteData {
    return {
      symbol: data.symbol,
      price: Number(data.price.toFixed(2)),
      change: Number(data.change.toFixed(2)),
      changePercent: Number(data.changePercent.toFixed(2)),
      volume: data.volume || 0,
      high: data.high || data.price,
      low: data.low || data.price,
      open: data.open || data.price,
      previousClose: data.previousClose || data.price,
      timestamp: data.timestamp,
      source: 'polygon',
      lastUpdated: new Date().toISOString()
    };
  }

  private normalizeAlphaVantageQuote(data: any): UnifiedQuoteData {
    return {
      symbol: data.symbol,
      price: Number(data.price.toFixed(2)),
      change: Number(data.change.toFixed(2)),
      changePercent: Number(data.changePercent.toFixed(2)),
      volume: data.volume || 0,
      high: data.high || data.price,
      low: data.low || data.price,
      open: data.open || data.price,
      previousClose: data.previousClose || data.price,
      source: 'alpha_vantage',
      lastUpdated: new Date().toISOString()
    };
  }

  private generateFallbackQuote(symbol: string): UnifiedQuoteData {
    // Generate realistic fallback data for demo purposes (updated prices as of January 2025)
    const basePrices: Record<string, number> = {
      'AAPL': 175,   // Apple Inc.
      'GOOGL': 145,  // Alphabet Inc.
      'MSFT': 345,   // Microsoft Corporation
      'TSLA': 240,   // Tesla Inc.
      'NVDA': 460,   // NVIDIA Corporation
      'META': 325,   // Meta Platforms Inc.
      'AMZN': 180,   // Amazon.com Inc.
      'SPY': 430,    // S&P 500 ETF
      'QQQ': 380,    // NASDAQ ETF
      'IWM': 200,    // Russell 2000
      'JPM': 225,    // JPMorgan Chase
      'JNJ': 160,    // Johnson & Johnson
      'XOM': 118,    // Exxon Mobil
      'BAC': 45,     // Bank of America
      'WFC': 65,     // Wells Fargo
      'GS': 520,     // Goldman Sachs
      'MS': 120,     // Morgan Stanley
      'HD': 385,     // Home Depot
      'MCD': 290,    // McDonald's
      'NKE': 85,     // Nike
      'SBUX': 95,    // Starbucks
      'CVX': 165,    // Chevron
      'COP': 110,    // ConocoPhillips
      'EOG': 135,    // EOG Resources
      'SLB': 45,     // Schlumberger
      'NFLX': 520,   // Netflix
      'DIS': 115,    // Disney
      'VZ': 42,      // Verizon
      'XLC': 85,     // Communication Services ETF
      'XLE': 95,     // Energy ETF
      'XLF': 42,     // Financial ETF
      'XLK': 215,    // Technology ETF
      'XLV': 135,    // Healthcare ETF
      'XLY': 185     // Consumer Discretionary ETF
    };

    const basePrice = basePrices[symbol] || 100;
    const changePercent = (Math.random() - 0.5) * 6; // -3% to +3% (more realistic daily movement)
    const change = (basePrice * changePercent) / 100;
    const price = basePrice + change;

    return {
      symbol: symbol.toUpperCase(),
      price: Number(price.toFixed(2)),
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      volume: Math.floor(Math.random() * 1000000) + 100000,
      high: Number((price + Math.abs(change) + Math.random() * 5).toFixed(2)),
      low: Number((price - Math.abs(change) - Math.random() * 5).toFixed(2)),
      open: Number((basePrice + (Math.random() - 0.5) * 10).toFixed(2)),
      previousClose: Number(basePrice.toFixed(2)),
      source: 'fallback',
      lastUpdated: new Date().toISOString()
    };
  }

  async getQuote(symbol: string): Promise<UnifiedQuoteData> {
    this.updateProviderStatus();
    
    // Strategy 1: Try Polygon first (better rate limits and data quality)
    if (this.providerStatus.polygon.available && 
        this.providerStatus.polygon.rateLimitStatus.requestsInWindow < this.providerStatus.polygon.rateLimitStatus.maxRequests) {
      try {
        console.log(`Fetching quote for ${symbol} from Polygon`);
        const polygonData = await polygonService.getQuote(symbol);
        return this.normalizePolygonQuote(polygonData);
      } catch (error) {
        console.warn(`Polygon failed for ${symbol}, trying Alpha Vantage:`, error instanceof Error ? error.message : error);
        this.providerStatus.polygon.lastError = error instanceof Error ? error.message : 'Unknown error';
      }
    }

    // Strategy 2: Fallback to Alpha Vantage
    if (this.providerStatus.alphaVantage.available) {
      try {
        console.log(`Fetching quote for ${symbol} from Alpha Vantage`);
        const alphaVantageData = await alphaVantageService.getQuote(symbol);
        return this.normalizeAlphaVantageQuote(alphaVantageData);
      } catch (error) {
        console.warn(`Alpha Vantage failed for ${symbol}, using fallback:`, error instanceof Error ? error.message : error);
        this.providerStatus.alphaVantage.lastError = error instanceof Error ? error.message : 'Unknown error';
      }
    }

    // Strategy 3: Generate fallback data to ensure service continuity
    console.log(`Using fallback data for ${symbol}`);
    return this.generateFallbackQuote(symbol);
  }

  async getTickerInfo(symbol: string): Promise<UnifiedTickerInfo> {
    this.updateProviderStatus();

    // Try Polygon first for ticker info (more comprehensive)
    if (this.providerStatus.polygon.available && 
        this.providerStatus.polygon.rateLimitStatus.requestsInWindow < this.providerStatus.polygon.rateLimitStatus.maxRequests) {
      try {
        const polygonData = await polygonService.getTickerInfo(symbol);
        return {
          symbol: polygonData.symbol,
          name: polygonData.name,
          exchange: polygonData.exchange,
          market: polygonData.market,
          type: polygonData.type,
          currency: polygonData.currency,
          marketCap: polygonData.marketCap,
          source: 'polygon'
        };
      } catch (error) {
        console.warn(`Polygon ticker info failed for ${symbol}:`, error instanceof Error ? error.message : error);
      }
    }

    // Fallback to basic company names (Alpha Vantage doesn't have dedicated ticker info endpoint)
    const companyNames: Record<string, string> = {
      'AAPL': 'Apple Inc.',
      'GOOGL': 'Alphabet Inc.',
      'MSFT': 'Microsoft Corporation',
      'TSLA': 'Tesla Inc.',
      'NVDA': 'NVIDIA Corporation',
      'META': 'Meta Platforms Inc.',
      'AMZN': 'Amazon.com Inc.',
      'SPY': 'SPDR S&P 500 ETF Trust',
      'QQQ': 'Invesco QQQ Trust',
      'IWM': 'iShares Russell 2000 ETF'
    };

    return {
      symbol: symbol.toUpperCase(),
      name: companyNames[symbol] || `${symbol} Corporation`,
      source: 'fallback'
    };
  }

  async getIntradayData(symbol: string, interval: string = '5min'): Promise<any> {
    this.updateProviderStatus();

    // Try Polygon first
    if (this.providerStatus.polygon.available && 
        this.providerStatus.polygon.rateLimitStatus.requestsInWindow < this.providerStatus.polygon.rateLimitStatus.maxRequests) {
      try {
        const polygonInterval = interval.replace('min', ''); // Convert '5min' to '5'
        return await polygonService.getIntradayData(symbol, polygonInterval);
      } catch (error) {
        console.warn(`Polygon intraday failed for ${symbol}, trying Alpha Vantage:`, error instanceof Error ? error.message : error);
      }
    }

    // Fallback to Alpha Vantage
    try {
      return await alphaVantageService.getIntradayData(symbol, interval);
    } catch (error) {
      console.warn(`Alpha Vantage intraday failed for ${symbol}:`, error instanceof Error ? error.message : error);
      throw error; // Re-throw if both providers fail for chart data
    }
  }

  getProviderStatus(): ProviderStatus {
    this.updateProviderStatus();
    return { ...this.providerStatus };
  }

  // Method to get multiple quotes efficiently
  async getBulkQuotes(symbols: string[]): Promise<Map<string, UnifiedQuoteData>> {
    const results = new Map<string, UnifiedQuoteData>();
    
    // Process symbols in batches to respect rate limits
    for (const symbol of symbols) {
      try {
        const quote = await this.getQuote(symbol);
        results.set(symbol, quote);
        
        // Small delay between requests to be respectful of rate limits
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Failed to get quote for ${symbol}:`, error);
        // Continue with next symbol instead of failing the entire batch
      }
    }
    
    return results;
  }

  // Health check method
  async healthCheck(): Promise<{ status: 'healthy' | 'degraded' | 'unavailable'; details: ProviderStatus }> {
    const status = this.getProviderStatus();
    
    if (status.polygon.available || status.alphaVantage.available) {
      if (status.polygon.available && status.alphaVantage.available) {
        return { status: 'healthy', details: status };
      } else {
        return { status: 'degraded', details: status };
      }
    } else {
      return { status: 'unavailable', details: status };
    }
  }
}

export const marketDataAggregator = new MarketDataAggregator();