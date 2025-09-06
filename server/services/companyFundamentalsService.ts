import { polygonService } from './polygonService';
import { alphaVantageService } from './alphaVantageService';
import { marketDataAggregator } from './marketDataAggregator';
import { CompanyProfile, CompanySearchResult, SectorPerformance, SECTOR_MAPPINGS } from '../../shared/types/company';

export class CompanyFundamentalsService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private cacheTimeout = 300000; // 5 minute cache for company data
  
  // Curated company database for search and fallback
  private companyDatabase: Map<string, Partial<CompanyProfile>> = new Map([
    ['AAPL', { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', exchange: 'NASDAQ', industry: 'Consumer Electronics' }],
    ['MSFT', { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', exchange: 'NASDAQ', industry: 'Software' }],
    ['GOOGL', { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', exchange: 'NASDAQ', industry: 'Internet Software & Services' }],
    ['NVDA', { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', exchange: 'NASDAQ', industry: 'Semiconductors' }],
    ['TSLA', { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Technology', exchange: 'NASDAQ', industry: 'Electric Vehicles' }],
    ['META', { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology', exchange: 'NASDAQ', industry: 'Social Media' }],
    ['AMZN', { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary', exchange: 'NASDAQ', industry: 'E-commerce' }],
    ['JPM', { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financial', exchange: 'NYSE', industry: 'Banking' }],
    ['JNJ', { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare', exchange: 'NYSE', industry: 'Pharmaceuticals' }],
    ['XOM', { symbol: 'XOM', name: 'Exxon Mobil Corporation', sector: 'Energy', exchange: 'NYSE', industry: 'Oil & Gas' }],
    ['SPY', { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', sector: 'ETF', exchange: 'NYSE', industry: 'Index Fund' }],
    ['QQQ', { symbol: 'QQQ', name: 'Invesco QQQ Trust', sector: 'ETF', exchange: 'NASDAQ', industry: 'Tech Index Fund' }],
    ['IWM', { symbol: 'IWM', name: 'iShares Russell 2000 ETF', sector: 'ETF', exchange: 'NYSE', industry: 'Small Cap Index Fund' }],
    // Major sector ETFs
    ['XLK', { symbol: 'XLK', name: 'Technology Select Sector SPDR Fund', sector: 'ETF', exchange: 'NYSE', industry: 'Technology ETF' }],
    ['XLV', { symbol: 'XLV', name: 'Health Care Select Sector SPDR Fund', sector: 'ETF', exchange: 'NYSE', industry: 'Healthcare ETF' }],
    ['XLF', { symbol: 'XLF', name: 'Financial Select Sector SPDR Fund', sector: 'ETF', exchange: 'NYSE', industry: 'Financial ETF' }],
    ['XLY', { symbol: 'XLY', name: 'Consumer Discretionary Select Sector SPDR Fund', sector: 'ETF', exchange: 'NYSE', industry: 'Consumer ETF' }],
    ['XLE', { symbol: 'XLE', name: 'Energy Select Sector SPDR Fund', sector: 'ETF', exchange: 'NYSE', industry: 'Energy ETF' }],
    ['XLC', { symbol: 'XLC', name: 'Communication Services Select Sector SPDR Fund', sector: 'ETF', exchange: 'NYSE', industry: 'Communication ETF' }]
  ]);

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

  async getCompanyProfile(symbol: string): Promise<CompanyProfile> {
    try {
      const cacheKey = `company_profile_${symbol}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // Try Polygon first for comprehensive company data
      try {
        const polygonData = await polygonService.getTickerInfo(symbol);
        const quote = await marketDataAggregator.getQuote(symbol);
        
        const profile: CompanyProfile = {
          symbol: polygonData.symbol,
          name: polygonData.name,
          sector: this.getSectorFromSymbol(symbol),
          exchange: polygonData.exchange,
          marketCap: polygonData.marketCap || (quote.price * quote.volume * 1000),
          source: 'polygon',
          lastUpdated: new Date().toISOString()
        };

        this.setCachedData(cacheKey, profile);
        return profile;
      } catch (polygonError) {
        console.log(`Polygon company profile failed for ${symbol}, using local data`);
      }

      // Fallback to local curated data with live price
      const localData = this.companyDatabase.get(symbol);
      if (localData) {
        const quote = await marketDataAggregator.getQuote(symbol);
        
        const profile: CompanyProfile = {
          ...localData,
          symbol,
          sector: localData.sector || 'Unknown',
          marketCap: quote.price * quote.volume * 1000,
          source: 'local',
          lastUpdated: new Date().toISOString()
        } as CompanyProfile;

        this.setCachedData(cacheKey, profile);
        return profile;
      }

      // Ultimate fallback
      throw new Error(`No company data found for ${symbol}`);
    } catch (error) {
      console.error(`Error fetching company profile for ${symbol}:`, error);
      
      // Return minimal profile as last resort
      return {
        symbol: symbol.toUpperCase(),
        name: `${symbol} Corporation`,
        sector: 'Unknown',
        source: 'local',
        lastUpdated: new Date().toISOString()
      };
    }
  }

  async searchCompanies(query: string, limit: number = 10): Promise<CompanySearchResult[]> {
    if (!query || query.length < 1) return [];
    
    const results: CompanySearchResult[] = [];
    const queryLower = query.toLowerCase();

    // Search in local database first
    for (const [symbol, company] of Array.from(this.companyDatabase.entries())) {
      const symbolMatch = symbol.toLowerCase().includes(queryLower);
      const nameMatch = company.name?.toLowerCase().includes(queryLower) || false;
      
      if (symbolMatch || nameMatch) {
        let relevanceScore = 0;
        
        // Exact symbol match gets highest score
        if (symbol.toLowerCase() === queryLower) {
          relevanceScore = 1.0;
        } else if (symbol.toLowerCase().startsWith(queryLower)) {
          relevanceScore = 0.9;
        } else if (symbolMatch) {
          relevanceScore = 0.8;
        } else if (company.name?.toLowerCase().startsWith(queryLower)) {
          relevanceScore = 0.7;
        } else if (nameMatch) {
          relevanceScore = 0.6;
        }

        results.push({
          symbol,
          name: company.name || `${symbol} Corporation`,
          exchange: company.exchange,
          sector: company.sector,
          relevanceScore
        });
      }
    }

    // Sort by relevance and limit results
    return results
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit);
  }

  async getSectorPerformance(): Promise<SectorPerformance[]> {
    try {
      const cacheKey = 'sector_performance';
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      const sectorData: SectorPerformance[] = [];

      for (const sector of SECTOR_MAPPINGS) {
        try {
          // Get quotes for all symbols in the sector
          const quotes = await Promise.allSettled(
            sector.symbols.map(symbol => marketDataAggregator.getQuote(symbol))
          );

          const validQuotes = quotes
            .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
            .map(result => result.value);

          if (validQuotes.length === 0) continue;

          // Calculate sector performance as average of constituent stocks
          const avgPerformance = validQuotes.reduce((sum, quote) => sum + quote.changePercent, 0) / validQuotes.length;
          const totalMarketCap = validQuotes.reduce((sum, quote) => sum + (quote.price * quote.volume * 1000), 0);
          const totalVolume = validQuotes.reduce((sum, quote) => sum + quote.volume, 0);

          // Find top gainers and losers in sector
          const sortedQuotes = validQuotes.sort((a, b) => b.changePercent - a.changePercent);
          const topGainers = sortedQuotes.slice(0, 3).map(quote => ({
            symbol: quote.symbol,
            name: this.companyDatabase.get(quote.symbol)?.name || `${quote.symbol} Corporation`,
            sector: sector.name,
            source: quote.source,
            lastUpdated: new Date().toISOString()
          } as CompanyProfile));

          const topLosers = sortedQuotes.slice(-3).reverse().map(quote => ({
            symbol: quote.symbol,
            name: this.companyDatabase.get(quote.symbol)?.name || `${quote.symbol} Corporation`,
            sector: sector.name,
            source: quote.source,
            lastUpdated: new Date().toISOString()
          } as CompanyProfile));

          sectorData.push({
            sector: sector.name,
            performance: Number(avgPerformance.toFixed(2)),
            marketCap: totalMarketCap,
            volume: totalVolume,
            topGainers,
            topLosers,
            representativeEtf: sector.etf,
            color: this.getPerformanceColor(avgPerformance)
          });
        } catch (error) {
          console.error(`Error calculating performance for sector ${sector.name}:`, error);
        }
      }

      this.setCachedData(cacheKey, sectorData);
      return sectorData;
    } catch (error) {
      console.error('Error getting sector performance:', error);
      return [];
    }
  }

  private getSectorFromSymbol(symbol: string): string {
    for (const sector of SECTOR_MAPPINGS) {
      if (sector.symbols.includes(symbol)) {
        return sector.name;
      }
    }
    return this.companyDatabase.get(symbol)?.sector || 'Unknown';
  }

  private getPerformanceColor(performance: number): string {
    if (performance >= 3) return '#10b981'; // Strong green
    if (performance >= 1) return '#84cc16'; // Light green
    if (performance >= 0) return '#eab308'; // Yellow
    if (performance >= -1) return '#f97316'; // Orange
    if (performance >= -3) return '#ef4444'; // Red
    return '#dc2626'; // Dark red
  }

  // Get all available symbols for autocomplete
  getAllSymbols(): string[] {
    return Array.from(this.companyDatabase.keys()).sort();
  }

  // Get companies by sector
  getCompaniesBySector(sector: string): CompanyProfile[] {
    const companies: CompanyProfile[] = [];
    
    for (const [symbol, company] of Array.from(this.companyDatabase.entries())) {
      if (company.sector === sector) {
        companies.push({
          ...company,
          symbol,
          sector: company.sector || sector,
          source: 'local',
          lastUpdated: new Date().toISOString()
        } as CompanyProfile);
      }
    }
    
    return companies;
  }
}

export const companyFundamentalsService = new CompanyFundamentalsService();