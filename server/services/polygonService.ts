interface PolygonQuoteResponse {
  results?: {
    c: number; // close price
    h: number; // high price
    l: number; // low price
    o: number; // open price
    v: number; // volume
    vw: number; // volume weighted average price
    t: number; // timestamp
  }[];
  status: string;
  error?: string;
  message?: string;
}

interface PolygonTickerResponse {
  results?: {
    ticker: string;
    name: string;
    market: string;
    locale: string;
    primary_exchange: string;
    type: string;
    active: boolean;
    currency_name: string;
    cik?: string;
    composite_figi?: string;
    share_class_figi?: string;
    market_cap?: number;
  };
  status: string;
  error?: string;
}

interface PolygonAggregatesResponse {
  ticker: string;
  queryCount: number;
  resultsCount: number;
  adjusted: boolean;
  results?: Array<{
    c: number; // close
    h: number; // high
    l: number; // low
    n: number; // number of transactions
    o: number; // open
    t: number; // timestamp
    v: number; // volume
    vw: number; // volume weighted average
  }>;
  status: string;
  error?: string;
}

class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests: number;
  private readonly timeWindow: number;

  constructor(maxRequests: number, timeWindowMs: number) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindowMs;
  }

  async checkLimit(): Promise<void> {
    const now = Date.now();
    
    // Remove old requests outside the time window
    this.requests = this.requests.filter(time => now - time < this.timeWindow);
    
    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = Math.min(...this.requests);
      const waitTime = this.timeWindow - (now - oldestRequest) + 100; // Add 100ms buffer
      
      if (waitTime > 0) {
        console.log(`Rate limit reached, waiting ${waitTime}ms`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        return this.checkLimit(); // Recursive check after waiting
      }
    }
    
    this.requests.push(now);
  }
}

export class PolygonService {
  private apiKey: string;
  private baseUrl = 'https://api.polygon.io';
  private cache = new Map<string, { data: any; timestamp: number }>();
  private cacheTimeout = 60000; // 1 minute cache
  private rateLimiter: RateLimiter;

  constructor() {
    this.apiKey = process.env.POLYGON_API_KEY || '';
    // Free tier: 5 requests per minute
    this.rateLimiter = new RateLimiter(5, 60000);
    
    if (!this.apiKey) {
      console.warn('Polygon API key not found. Service will use fallback data.');
    }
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

  private async makeRequest(url: string): Promise<any> {
    if (!this.apiKey) {
      throw new Error('Polygon API key not available');
    }

    await this.rateLimiter.checkLimit();
    
    const fullUrl = `${url}&apikey=${this.apiKey}`;
    const response = await fetch(fullUrl);
    const data = await response.json();
    
    if (data.status === 'ERROR' || data.error) {
      throw new Error(data.error || data.message || 'Polygon API error');
    }
    
    return data;
  }

  async getQuote(symbol: string): Promise<any> {
    try {
      // Check cache first
      const cacheKey = `polygon_quote_${symbol}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // Get previous day's data (most reliable for free tier)
      const url = `${this.baseUrl}/v2/aggs/ticker/${symbol}/prev?adjusted=true`;
      const data: PolygonAggregatesResponse = await this.makeRequest(url);

      if (!data.results || data.results.length === 0) {
        throw new Error(`No data found for symbol ${symbol}`);
      }

      const result = data.results[0];
      const price = result.c;
      const open = result.o;
      const change = price - open;
      const changePercent = ((change / open) * 100);

      const formattedResult = {
        symbol: symbol.toUpperCase(),
        price: price,
        change: change,
        changePercent: changePercent,
        volume: result.v,
        high: result.h,
        low: result.l,
        open: result.o,
        previousClose: result.c, // For previous day data, close is the previous close
        timestamp: result.t,
        source: 'polygon'
      };

      // Cache the result
      this.setCachedData(cacheKey, formattedResult);
      return formattedResult;
    } catch (error) {
      console.error(`Error fetching Polygon quote for ${symbol}:`, error);
      throw error; // Re-throw to let aggregator handle fallback
    }
  }

  async getTickerInfo(symbol: string): Promise<any> {
    try {
      const cacheKey = `polygon_ticker_${symbol}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      const url = `${this.baseUrl}/v3/reference/tickers/${symbol}?`;
      const data: PolygonTickerResponse = await this.makeRequest(url);

      if (!data.results) {
        throw new Error(`No ticker info found for ${symbol}`);
      }

      const result = {
        symbol: data.results.ticker,
        name: data.results.name,
        market: data.results.market,
        exchange: data.results.primary_exchange,
        type: data.results.type,
        active: data.results.active,
        currency: data.results.currency_name,
        marketCap: data.results.market_cap,
        source: 'polygon'
      };

      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error(`Error fetching Polygon ticker info for ${symbol}:`, error);
      throw error;
    }
  }

  async getIntradayData(symbol: string, interval: string = '5'): Promise<any> {
    try {
      const cacheKey = `polygon_intraday_${symbol}_${interval}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // Get last 2 days of data with specified interval
      const to = new Date();
      const from = new Date(to.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago
      
      const fromStr = from.toISOString().split('T')[0];
      const toStr = to.toISOString().split('T')[0];
      
      const url = `${this.baseUrl}/v2/aggs/ticker/${symbol}/range/${interval}/minute/${fromStr}/${toStr}?adjusted=true&sort=asc&limit=50`;
      const data: PolygonAggregatesResponse = await this.makeRequest(url);

      if (!data.results || data.results.length === 0) {
        throw new Error(`No intraday data found for ${symbol}`);
      }

      // Convert to format matching Alpha Vantage
      const chartData = data.results.map(item => ({
        timestamp: new Date(item.t).toISOString(),
        open: item.o,
        high: item.h,
        low: item.l,
        close: item.c,
        volume: item.v
      }));

      this.setCachedData(cacheKey, chartData);
      return chartData;
    } catch (error) {
      console.error(`Error fetching Polygon intraday data for ${symbol}:`, error);
      throw error;
    }
  }

  // Utility method to check rate limit status
  getRateLimitStatus(): { requestsInWindow: number; maxRequests: number; timeWindow: number } {
    const now = Date.now();
    const recentRequests = this.rateLimiter['requests'].filter((time: number) => now - time < this.rateLimiter['timeWindow']);
    
    return {
      requestsInWindow: recentRequests.length,
      maxRequests: this.rateLimiter['maxRequests'],
      timeWindow: this.rateLimiter['timeWindow']
    };
  }
}

export const polygonService = new PolygonService();