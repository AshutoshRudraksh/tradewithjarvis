import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Plus, 
  Minus,
  PieChart,
  Target
} from 'lucide-react';

interface PortfolioHolding {
  symbol: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  totalValue: number;
  totalCost: number;
  gainLoss: number;
  gainLossPercent: number;
}

interface TradeDialogProps {
  symbol: string;
  action: 'buy' | 'sell';
  currentPrice: number;
  isOpen: boolean;
  onClose: () => void;
  onTrade: (symbol: string, action: 'buy' | 'sell', shares: number, price: number) => void;
}

function TradeDialog({ symbol, action, currentPrice, isOpen, onClose, onTrade }: TradeDialogProps) {
  const [shares, setShares] = useState('');
  const [price, setPrice] = useState(currentPrice.toString());

  const totalValue = parseFloat(shares) * parseFloat(price) || 0;

  const handleSubmit = () => {
    if (!shares || !price) return;
    
    const shareCount = parseFloat(shares);
    const priceValue = parseFloat(price);
    
    // Validate inputs
    if (shareCount <= 0) {
      alert('Please enter a valid number of shares');
      return;
    }
    
    if (priceValue <= 0) {
      alert('Please enter a valid price greater than $0');
      return;
    }
    
    onTrade(symbol, action, shareCount, priceValue);
    onClose();
    setShares('');
    setPrice(currentPrice.toString());
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-cyan-400">
            {action === 'buy' ? 'Buy' : 'Sell'} {symbol}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-gray-300">Number of Shares</Label>
            <Input
              type="number"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              placeholder="Enter shares"
              className="bg-gray-800 border-gray-600 text-white"
              data-testid="input-shares"
            />
          </div>
          <div>
            <Label className="text-gray-300">Price per Share</Label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              className="bg-gray-800 border-gray-600 text-white"
              data-testid="input-price"
            />
          </div>
          <div className="bg-gray-800/50 p-3 rounded">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total Value:</span>
              <span className="text-white font-semibold">
                ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSubmit}
              disabled={!shares || !price}
              className={action === 'buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              data-testid="button-confirm-trade"
            >
              Confirm {action === 'buy' ? 'Purchase' : 'Sale'}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface TradingPortfolioProps {
  tradeDialog: {
    symbol: string;
    action: 'buy' | 'sell';
    price: number;
  } | null;
  onCloseTradeDialog: () => void;
  onOpenTradeDialog: (dialog: {
    symbol: string;
    action: 'buy' | 'sell';
    price: number;
  }) => void;
}

export function TradingPortfolio({ tradeDialog, onCloseTradeDialog, onOpenTradeDialog }: TradingPortfolioProps) {
  const [portfolio, setPortfolio] = useState<PortfolioHolding[]>([]);
  const [cashBalance, setCashBalance] = useState(100000); // Start with $100k virtual money
  const { toast } = useToast();

  const { data: marketData = [] } = useQuery<any[]>({
    queryKey: ['/api/market-data'],
    refetchInterval: 30000,
  });

  // Load portfolio from localStorage
  useEffect(() => {
    const savedPortfolio = localStorage.getItem('trading-portfolio');
    const savedBalance = localStorage.getItem('trading-balance');
    
    if (savedPortfolio) {
      try {
        setPortfolio(JSON.parse(savedPortfolio));
      } catch (error) {
        console.error('Failed to load portfolio:', error);
      }
    }
    
    if (savedBalance) {
      setCashBalance(parseFloat(savedBalance));
    }
  }, []);

  // Update current prices and recalculate portfolio
  useEffect(() => {
    if (portfolio.length > 0 && marketData.length > 0) {
      const updatedPortfolio = portfolio.map(holding => {
        const marketInfo = marketData.find((asset: any) => asset.symbol === holding.symbol);
        if (marketInfo) {
          const currentPrice = parseFloat(marketInfo.price);
          const totalValue = holding.shares * currentPrice;
          const gainLoss = totalValue - holding.totalCost;
          const gainLossPercent = (gainLoss / holding.totalCost) * 100;
          
          return {
            ...holding,
            currentPrice,
            totalValue,
            gainLoss,
            gainLossPercent
          };
        }
        return holding;
      });
      
      setPortfolio(updatedPortfolio);
      localStorage.setItem('trading-portfolio', JSON.stringify(updatedPortfolio));
    }
  }, [marketData]);

  const executeTrade = (symbol: string, action: 'buy' | 'sell', shares: number, price: number) => {
    const totalCost = shares * price;
    
    if (action === 'buy') {
      if (totalCost > cashBalance) {
        toast({
          title: "Insufficient Funds",
          description: `You need $${totalCost.toLocaleString()} but only have $${cashBalance.toLocaleString()}`,
          variant: "destructive"
        });
        return;
      }
      
      // Add to portfolio
      const existingHolding = portfolio.find(h => h.symbol === symbol);
      let updatedPortfolio;
      
      if (existingHolding) {
        // Update existing holding
        const newShares = existingHolding.shares + shares;
        const newTotalCost = existingHolding.totalCost + totalCost;
        const newAvgCost = newTotalCost / newShares;
        
        updatedPortfolio = portfolio.map(h => 
          h.symbol === symbol ? {
            ...h,
            shares: newShares,
            avgCost: newAvgCost,
            totalCost: newTotalCost,
            totalValue: newShares * price,
            gainLoss: (newShares * price) - newTotalCost,
            gainLossPercent: ((newShares * price) - newTotalCost) / newTotalCost * 100
          } : h
        );
      } else {
        // Add new holding
        updatedPortfolio = [...portfolio, {
          symbol,
          shares,
          avgCost: price,
          currentPrice: price,
          totalValue: totalCost,
          totalCost,
          gainLoss: 0,
          gainLossPercent: 0
        }];
      }
      
      setPortfolio(updatedPortfolio);
      setCashBalance(cashBalance - totalCost);
      localStorage.setItem('trading-portfolio', JSON.stringify(updatedPortfolio));
      localStorage.setItem('trading-balance', (cashBalance - totalCost).toString());
      
      toast({
        title: "Trade Executed",
        description: `Bought ${shares} shares of ${symbol} at $${price.toFixed(2)}`,
      });
      
    } else {
      // Sell
      const holding = portfolio.find(h => h.symbol === symbol);
      if (!holding || holding.shares < shares) {
        toast({
          title: "Insufficient Shares",
          description: `You only own ${holding?.shares || 0} shares of ${symbol}`,
          variant: "destructive"
        });
        return;
      }
      
      const saleValue = shares * price;
      const newShares = holding.shares - shares;
      
      let updatedPortfolio;
      if (newShares === 0) {
        // Remove holding completely
        updatedPortfolio = portfolio.filter(h => h.symbol !== symbol);
      } else {
        // Update holding
        const newTotalCost = holding.totalCost * (newShares / holding.shares);
        updatedPortfolio = portfolio.map(h => 
          h.symbol === symbol ? {
            ...h,
            shares: newShares,
            totalCost: newTotalCost,
            totalValue: newShares * price,
            gainLoss: (newShares * price) - newTotalCost,
            gainLossPercent: ((newShares * price) - newTotalCost) / newTotalCost * 100
          } : h
        );
      }
      
      setPortfolio(updatedPortfolio);
      setCashBalance(cashBalance + saleValue);
      localStorage.setItem('trading-portfolio', JSON.stringify(updatedPortfolio));
      localStorage.setItem('trading-balance', (cashBalance + saleValue).toString());
      
      toast({
        title: "Trade Executed",
        description: `Sold ${shares} shares of ${symbol} at $${price.toFixed(2)}`,
      });
    }
  };

  const totalPortfolioValue = portfolio.reduce((sum, holding) => sum + holding.totalValue, 0);
  const totalGainLoss = portfolio.reduce((sum, holding) => sum + holding.gainLoss, 0);
  const totalGainLossPercent = portfolio.reduce((sum, holding) => sum + holding.totalCost, 0) > 0 
    ? (totalGainLoss / portfolio.reduce((sum, holding) => sum + holding.totalCost, 0)) * 100 
    : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <Card className="bg-gray-900/50 border-green-500/20" data-testid="portfolio-summary-card">
        <CardHeader>
          <CardTitle className="text-green-400 flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Trading Portfolio
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Cash Balance</p>
              <p className="text-white font-semibold text-lg">
                {formatCurrency(cashBalance)}
              </p>
            </div>
            
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Portfolio Value</p>
              <p className="text-white font-semibold text-lg">
                {formatCurrency(totalPortfolioValue)}
              </p>
            </div>
            
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Total Value</p>
              <p className="text-white font-semibold text-lg">
                {formatCurrency(cashBalance + totalPortfolioValue)}
              </p>
            </div>
            
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Total P&L</p>
              <div className="flex items-center gap-1">
                {totalGainLoss >= 0 ? 
                  <TrendingUp className="h-4 w-4 text-green-500" /> : 
                  <TrendingDown className="h-4 w-4 text-red-500" />
                }
                <p className={`font-semibold text-lg ${totalGainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {formatCurrency(totalGainLoss)}
                </p>
              </div>
              <p className={`text-sm ${totalGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {totalGainLossPercent > 0 ? '+' : ''}{totalGainLossPercent.toFixed(2)}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Holdings */}
      <Card className="bg-gray-900/50 border-purple-500/20" data-testid="portfolio-holdings-card">
        <CardHeader>
          <CardTitle className="text-purple-400 flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Your Holdings ({portfolio.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {portfolio.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No holdings in your portfolio</p>
              <p className="text-sm">Use the trading buttons on company symbols to start investing</p>
            </div>
          ) : (
            <ScrollArea className="h-64">
              <div className="space-y-3" data-testid="holdings-list">
                {portfolio.map((holding) => (
                  <div
                    key={holding.symbol}
                    className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg"
                    data-testid={`holding-${holding.symbol}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white font-mono">
                          {holding.symbol}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {holding.shares} shares
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-400">
                        Avg Cost: {formatCurrency(holding.avgCost)} | 
                        Current: {formatCurrency(holding.currentPrice)}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-white font-semibold">
                        {formatCurrency(holding.totalValue)}
                      </p>
                      <div className={`flex items-center gap-1 text-sm ${holding.gainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {holding.gainLoss >= 0 ? 
                          <TrendingUp className="h-3 w-3" /> : 
                          <TrendingDown className="h-3 w-3" />
                        }
                        {formatCurrency(holding.gainLoss)} ({holding.gainLossPercent.toFixed(2)}%)
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenTradeDialog({
                          symbol: holding.symbol,
                          action: 'buy',
                          price: holding.currentPrice
                        })}
                        className="text-green-400 border-green-400 hover:bg-green-400/10"
                        data-testid={`button-buy-more-${holding.symbol}`}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenTradeDialog({
                          symbol: holding.symbol,
                          action: 'sell',
                          price: holding.currentPrice
                        })}
                        className="text-red-400 border-red-400 hover:bg-red-400/10"
                        data-testid={`button-sell-${holding.symbol}`}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Trade Dialog */}
      {tradeDialog && (
        <TradeDialog
          symbol={tradeDialog.symbol}
          action={tradeDialog.action}
          currentPrice={tradeDialog.price}
          isOpen={!!tradeDialog}
          onClose={onCloseTradeDialog}
          onTrade={executeTrade}
        />
      )}
    </div>
  );
}