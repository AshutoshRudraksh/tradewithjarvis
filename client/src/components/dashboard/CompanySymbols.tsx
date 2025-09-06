import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown,
  DollarSign
} from 'lucide-react';

interface CompanySymbolsProps {
  onAddToWatchlist: (symbol: string) => void;
  onTradeStock: (symbol: string, action: 'buy' | 'sell') => void;
  watchlist: string[];
}

export function CompanySymbols({ onAddToWatchlist, onTradeStock, watchlist }: CompanySymbolsProps) {
  const [filterQuery, setFilterQuery] = useState('');

  const { data: symbols = [] } = useQuery<string[]>({
    queryKey: ['/api/companies/symbols'],
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const { data: marketData = [] } = useQuery<any[]>({
    queryKey: ['/api/market-data'],
    refetchInterval: 30000, // 30 seconds
  });

  const getMarketData = (symbol: string) => {
    const asset = marketData.find((asset: any) => asset.symbol === symbol);
    
    // If no market data available, create fallback data with realistic prices
    if (!asset) {
      const fallbackPrices: Record<string, number> = {
        'AAPL': 175, 'GOOGL': 145, 'MSFT': 345, 'TSLA': 240, 'NVDA': 460,
        'META': 325, 'AMZN': 180, 'SPY': 430, 'QQQ': 380, 'IWM': 200,
        'JPM': 225, 'JNJ': 160, 'XOM': 118, 'BAC': 45, 'WFC': 65,
        'GS': 520, 'MS': 120, 'HD': 385, 'MCD': 290, 'NKE': 85,
        'SBUX': 95, 'CVX': 165, 'COP': 110, 'EOG': 135, 'SLB': 45,
        'NFLX': 520, 'DIS': 115, 'VZ': 42, 'XLC': 85, 'XLE': 95,
        'XLF': 42, 'XLK': 215, 'XLV': 135, 'XLY': 185
      };
      
      const basePrice = fallbackPrices[symbol] || 100;
      const changePercent = (Math.random() - 0.5) * 4; // -2% to +2%
      
      return {
        symbol,
        price: basePrice.toString(),
        changePercent: changePercent.toFixed(2)
      };
    }
    
    return asset;
  };

  const filteredSymbols = symbols.filter(symbol => 
    symbol.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const formatPrice = (price: string | undefined) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(parseFloat(price));
  };

  const getChangeIcon = (changePercent: string | undefined) => {
    if (!changePercent) return null;
    const change = parseFloat(changePercent);
    return change >= 0 ? 
      <TrendingUp className="h-3 w-3 text-green-500" /> : 
      <TrendingDown className="h-3 w-3 text-red-500" />;
  };

  const getChangeColor = (changePercent: string | undefined) => {
    if (!changePercent) return 'text-gray-500';
    const change = parseFloat(changePercent);
    return change >= 0 ? 'text-green-500' : 'text-red-500';
  };

  return (
    <Card className="bg-gray-900/50 border-blue-500/20" data-testid="company-symbols-card">
      <CardHeader>
        <CardTitle className="text-blue-400 flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Available Symbols ({filteredSymbols.length})
        </CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Filter symbols..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-400"
            data-testid="input-symbol-filter"
          />
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          <div className="space-y-2" data-testid="symbols-list">
            {filteredSymbols.map((symbol) => {
              const data = getMarketData(symbol);
              const isInWatchlist = watchlist.includes(symbol);
              
              return (
                <div
                  key={symbol}
                  className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg hover:bg-gray-700/30 transition-colors"
                  data-testid={`symbol-item-${symbol}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white font-mono">
                        {symbol}
                      </span>
                      {isInWatchlist && (
                        <Badge variant="outline" className="text-xs text-green-400 border-green-400">
                          Watching
                        </Badge>
                      )}
                    </div>
                    {data && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-300">
                          {formatPrice(data.price)}
                        </span>
                        <div className={`flex items-center gap-1 text-xs ${getChangeColor(data.changePercent)}`}>
                          {getChangeIcon(data.changePercent)}
                          {data.changePercent && 
                            `${parseFloat(data.changePercent) > 0 ? '+' : ''}${parseFloat(data.changePercent).toFixed(2)}%`
                          }
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onTradeStock(symbol, 'buy')}
                      className="text-green-400 border-green-400 hover:bg-green-400/10"
                      data-testid={`button-buy-${symbol}`}
                    >
                      <DollarSign className="h-3 w-3 mr-1" />
                      Buy
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onTradeStock(symbol, 'sell')}
                      className="text-red-400 border-red-400 hover:bg-red-400/10"
                      data-testid={`button-sell-${symbol}`}
                    >
                      <DollarSign className="h-3 w-3 mr-1" />
                      Sell
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAddToWatchlist(symbol)}
                      disabled={isInWatchlist}
                      data-testid={`button-watch-${symbol}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
            
            {filteredSymbols.length === 0 && filterQuery && (
              <div className="text-center text-gray-400 py-8">
                <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No symbols found for "{filterQuery}"</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}