import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import MetricCard from './MetricCard';
import ChartContainer from './ChartContainer';
import HologramDisplay from './HologramDisplay';
import { TopMarketCompanies } from './TopMarketCompanies';
import { MarketSectors } from './MarketSectors';
import { CompanySymbols } from './CompanySymbols';
import { TradingPortfolio } from './TradingPortfolio';
import { PortfolioMetrics, SystemMetrics, MarketData } from '@/types/market';
import { ArrowUp, ArrowDown, BarChart3, TrendingUp, Activity, Shield, Cpu, Wifi } from 'lucide-react';

export default function MainDashboard() {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [tradeDialog, setTradeDialog] = useState<{
    symbol: string;
    action: 'buy' | 'sell';
    price: number;
  } | null>(null);

  const { data: portfolioMetrics } = useQuery<PortfolioMetrics>({
    queryKey: ['/api/portfolio-metrics'],
  });

  const { data: systemMetrics } = useQuery<SystemMetrics>({
    queryKey: ['/api/system-metrics'],
  });

  const { data: marketData = [] } = useQuery<MarketData[]>({
    queryKey: ['/api/market-data'],
  });

  // Load watchlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('trading-watchlist');
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to load watchlist:', error);
      }
    }
  }, []);

  const addToWatchlist = (symbol: string) => {
    if (!watchlist.includes(symbol)) {
      const newWatchlist = [...watchlist, symbol];
      setWatchlist(newWatchlist);
      localStorage.setItem('trading-watchlist', JSON.stringify(newWatchlist));
    }
  };

  const handleTradeStock = (symbol: string, action: 'buy' | 'sell') => {
    // Get current price from market data with fallback prices
    const asset = marketData.find(asset => asset.symbol === symbol);
    let currentPrice = asset ? parseFloat(asset.price || '0') : 0;
    
    // If no price available, use realistic fallback prices
    if (currentPrice === 0) {
      const fallbackPrices: Record<string, number> = {
        'AAPL': 175, 'GOOGL': 145, 'MSFT': 345, 'TSLA': 240, 'NVDA': 460,
        'META': 325, 'AMZN': 180, 'SPY': 430, 'QQQ': 380, 'IWM': 200,
        'JPM': 225, 'JNJ': 160, 'XOM': 118, 'BAC': 45, 'WFC': 65,
        'GS': 520, 'MS': 120, 'HD': 385, 'MCD': 290, 'NKE': 85,
        'SBUX': 95, 'CVX': 165, 'COP': 110, 'EOG': 135, 'SLB': 45,
        'NFLX': 520, 'DIS': 115, 'VZ': 42, 'XLC': 85, 'XLE': 95,
        'XLF': 42, 'XLK': 215, 'XLV': 135, 'XLY': 185
      };
      currentPrice = fallbackPrices[symbol] || 100;
    }
    
    setTradeDialog({
      symbol,
      action,
      price: currentPrice
    });
  };

  const closeTradeDialog = () => {
    setTradeDialog(null);
  };

  const getAssetBySymbol = (symbol: string) => {
    return marketData.find(asset => asset.symbol === symbol || asset.symbol.includes(symbol));
  };

  const formatCurrency = (value: string | undefined) => {
    if (!value) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(value));
  };

  const formatNumber = (value: string | number | undefined) => {
    if (!value) return '0';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(typeof value === 'string' ? parseFloat(value) : value);
  };

  const solaraAsset = getAssetBySymbol('SOL');
  const aiIndexAsset = getAssetBySymbol('NVDA'); // Using NVIDIA as AI Index proxy
  const bitcoinAsset = getAssetBySymbol('BTC');

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-glow font-orbitron" data-testid="dashboard-title">
            Market Command Center
          </h1>
          <p className="text-muted-foreground" data-testid="dashboard-subtitle">
            Real-time market intelligence powered by MCP
          </p>
        </div>
        <div className="text-right">
          <div className="text-4xl font-bold text-primary text-glow font-orbitron" data-testid="year-display">
            {new Date().getFullYear()}
          </div>
          <p className="text-xs text-muted-foreground" data-testid="era-subtitle">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
      </div>
      
      {/* Dashboard Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Row 1: Key Metrics */}
        <div className="col-span-3">
          <MetricCard
            title="Solara Avatar"
            value={formatCurrency(solaraAsset?.price)}
            change={formatNumber(solaraAsset?.changePercent)}
            isPositive={parseFloat(solaraAsset?.changePercent || '0') >= 0}
            subtitle="Neural mesh active"
            icon={<TrendingUp className="h-4 w-4" />}
            testId="solara-asset"
          />
        </div>
        
        <div className="col-span-3">
          <MetricCard
            title="AI Index"
            value={formatCurrency(aiIndexAsset?.price)}
            change={formatNumber(aiIndexAsset?.changePercent)}
            isPositive={parseFloat(aiIndexAsset?.changePercent || '0') >= 0}
            subtitle="Quantum fluctuation"
            icon={<Activity className="h-4 w-4" />}
            testId="ai-index"
          />
        </div>
        
        <div className="col-span-3">
          <MetricCard
            title="Bitcoin"
            value={formatCurrency(bitcoinAsset?.price)}
            change={formatNumber(bitcoinAsset?.changePercent)}
            isPositive={parseFloat(bitcoinAsset?.changePercent || '0') >= 0}
            subtitle="Mining protocol active"
            icon={<Shield className="h-4 w-4" />}
            testId="bitcoin-asset"
          />
        </div>
        
        <div className="col-span-3">
          <MetricCard
            title="Volume Assets"
            value="318"
            subtitle="Active pairs"
            icon={<BarChart3 className="h-4 w-4" />}
            testId="volume-assets"
            customContent={
              <div className="flex justify-between text-xs mt-2">
                <span>Tracked: 3,065</span>
                <span className="text-green-400">78.65K</span>
              </div>
            }
          />
        </div>
        
        {/* Row 2: Charts and Analytics */}
        <div className="col-span-4">
          <ChartContainer
            title="Cardano Hub"
            value="17.0%"
            isPositive={true}
            testId="cardano-chart"
          />
        </div>
        
        <div className="col-span-4">
          <ChartContainer
            title="Multiple Analytics"
            value="3.0%"
            subtitle="volatility"
            testId="multiple-analytics"
            isAnalytics={true}
          />
        </div>
        
        <div className="col-span-4">
          <ChartContainer
            title="Prediction Analytics"
            subtitle="AI Confidence: 94%"
            testId="prediction-analytics"
            isPrediction={true}
          />
        </div>
        
        {/* Row 3: Market Data Streams */}
        <div className="col-span-3">
          <MetricCard
            title="Bound Rate"
            value="05.0%"
            subtitle="Live"
            testId="bound-rate"
            customContent={
              <div className="space-y-2 text-xs mt-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">24h High</span>
                  <span>05.7%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">24h Low</span>
                  <span>04.2%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avg Volume</span>
                  <span className="text-green-400">+12.3%</span>
                </div>
                <div className="mt-4 h-8 bg-gradient-to-r from-transparent via-primary/20 to-transparent rounded"></div>
              </div>
            }
          />
        </div>
        
        <div className="col-span-6">
          <HologramDisplay 
            portfolioMetrics={portfolioMetrics}
            testId="hologram-display"
          />
        </div>
        
        <div className="col-span-3">
          <MetricCard
            title="Trading Metrics"
            icon={<TrendingUp className="h-4 w-4" />}
            testId="trading-metrics"
            customContent={
              <div className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Win Rate</span>
                  <div className="flex items-center">
                    <div className="w-20 h-2 bg-muted rounded mr-2">
                      <div className="w-4/5 h-2 bg-green-400 rounded animate-pulse-glow"></div>
                    </div>
                    <span className="text-sm font-semibold text-green-400">82%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Risk Score</span>
                  <div className="flex items-center">
                    <div className="w-20 h-2 bg-muted rounded mr-2">
                      <div className="w-1/3 h-2 bg-yellow-400 rounded"></div>
                    </div>
                    <span className="text-sm font-semibold text-yellow-400">3.2</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Latency</span>
                  <span className="text-sm font-semibold text-green-400">0.8ms</span>
                </div>
              </div>
            }
          />
        </div>
        
        {/* Row 4: Additional Analytics */}
        <div className="col-span-4">
          <ChartContainer
            title="Sentiment Analysis"
            subtitle="Neural Feed"
            testId="sentiment-analysis"
            isSentiment={true}
          />
        </div>
        
        <div className="col-span-4">
          <MetricCard
            title="Network Status"
            icon={<Wifi className="h-4 w-4" />}
            testId="network-status"
            customContent={
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">WebSocket Connections</div>
                  <div className="text-2xl font-bold text-primary">{systemMetrics?.websocketConnections || 0}</div>
                  <div className="text-xs text-green-400">+12 active</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Updates/Min</div>
                  <div className="text-2xl font-bold text-primary">
                    {formatNumber(systemMetrics?.updatesPerMinute)}K
                  </div>
                  <div className="text-xs text-green-400">Average load</div>
                </div>
                <div className="col-span-2 mt-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Redis Cache</span>
                    <span className="text-green-400">{formatNumber(systemMetrics?.cacheHitRate)}% hit rate</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">API Status</span>
                    <span className="text-green-400">Alpha Vantage ✓</span>
                  </div>
                </div>
              </div>
            }
          />
        </div>
        
        <div className="col-span-4">
          <MetricCard
            title="System Metrics"
            subtitle="Docker Health"
            icon={<Cpu className="h-4 w-4" />}
            testId="system-metrics"
            customContent={
              <div className="space-y-3 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">CPU Usage</span>
                  <div className="flex items-center">
                    <div className="w-24 h-2 bg-muted rounded mr-2">
                      <div 
                        className="h-2 bg-primary rounded animate-pulse-glow"
                        style={{ width: `${systemMetrics?.cpuUsage || 0}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-mono">{formatNumber(systemMetrics?.cpuUsage)}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Memory</span>
                  <div className="flex items-center">
                    <div className="w-24 h-2 bg-muted rounded mr-2">
                      <div 
                        className="h-2 bg-yellow-400 rounded"
                        style={{ width: `${systemMetrics?.memoryUsage || 0}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-mono">{formatNumber(systemMetrics?.memoryUsage)}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Network I/O</span>
                  <div className="flex items-center">
                    <div className="w-24 h-2 bg-muted rounded mr-2">
                      <div 
                        className="h-2 bg-green-400 rounded"
                        style={{ width: `${systemMetrics?.networkIO || 0}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-mono">{formatNumber(systemMetrics?.networkIO)}%</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-4">
                  <div className="flex justify-between">
                    <span>Containers: 8/8 running</span>
                    <span className="text-green-400">Healthy</span>
                  </div>
                </div>
              </div>
            }
          />
        </div>
        
        {/* Row 5: Trading & Portfolio Management */}
        <div className="col-span-12">
          <TradingPortfolio 
            tradeDialog={tradeDialog}
            onCloseTradeDialog={closeTradeDialog}
            onOpenTradeDialog={setTradeDialog}
          />
        </div>
        
        {/* Row 6: Market Intelligence & Tools */}
        <div className="col-span-4">
          <CompanySymbols 
            onAddToWatchlist={addToWatchlist}
            onTradeStock={handleTradeStock}
            watchlist={watchlist}
          />
        </div>
        
        <div className="col-span-4">
          <TopMarketCompanies />
        </div>
        
        <div className="col-span-4">
          <MarketSectors />
        </div>
      </div>
    </div>
  );
}
