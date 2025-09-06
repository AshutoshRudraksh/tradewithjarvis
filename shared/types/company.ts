export interface CompanyProfile {
  symbol: string;
  name: string;
  description?: string;
  sector: string;
  industry?: string;
  exchange?: string;
  marketCap?: number;
  employees?: number;
  website?: string;
  logo?: string;
  fundamentals?: {
    peRatio?: number;
    revenue?: number;
    profit?: number;
    debtToEquity?: number;
    priceToBook?: number;
    dividendYield?: number;
  };
  source: 'polygon' | 'alpha_vantage' | 'local';
  lastUpdated: string;
}

export interface SectorPerformance {
  sector: string;
  performance: number; // % change
  marketCap: number;
  volume: number;
  topGainers: CompanyProfile[];
  topLosers: CompanyProfile[];
  representativeEtf: string; // SPY, XLK, XLF, etc.
  color: string; // Heat map color
}

export interface WatchlistItem {
  symbol: string;
  addedAt: string;
  alertPrice?: number;
  notes?: string;
  companyProfile?: CompanyProfile;
}

export interface CompanySearchResult {
  symbol: string;
  name: string;
  exchange?: string;
  sector?: string;
  marketCap?: number;
  relevanceScore: number; // 0-1 for search ranking
}

export interface SectorMapping {
  name: string;
  symbols: string[];
  color: string;
  etf: string;
}

// Predefined sector mappings
export const SECTOR_MAPPINGS: SectorMapping[] = [
  {
    name: 'Technology',
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'META', 'TSLA'],
    color: '#10b981', // Green
    etf: 'XLK'
  },
  {
    name: 'Healthcare',
    symbols: ['JNJ', 'UNH', 'PFE', 'ABBV', 'TMO'],
    color: '#3b82f6', // Blue
    etf: 'XLV'
  },
  {
    name: 'Financial',
    symbols: ['JPM', 'BAC', 'WFC', 'GS', 'MS'],
    color: '#8b5cf6', // Purple
    etf: 'XLF'
  },
  {
    name: 'Consumer Discretionary',
    symbols: ['AMZN', 'HD', 'MCD', 'NKE', 'SBUX'],
    color: '#f59e0b', // Orange
    etf: 'XLY'
  },
  {
    name: 'Energy',
    symbols: ['XOM', 'CVX', 'COP', 'EOG', 'SLB'],
    color: '#ef4444', // Red
    etf: 'XLE'
  },
  {
    name: 'Communication',
    symbols: ['GOOGL', 'META', 'NFLX', 'DIS', 'VZ'],
    color: '#06b6d4', // Cyan
    etf: 'XLC'
  }
];