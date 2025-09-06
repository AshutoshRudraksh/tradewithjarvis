import { PortfolioMetrics } from '@/types/market';

interface HologramDisplayProps {
  portfolioMetrics?: PortfolioMetrics;
  testId: string;
}

export default function HologramDisplay({ portfolioMetrics, testId }: HologramDisplayProps) {
  const formatCurrency = (value: string | undefined) => {
    if (!value) return '$0';
    const num = parseFloat(value);
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(1)}M`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatPercentage = (value: string | undefined) => {
    if (!value) return '0%';
    const num = parseFloat(value);
    return `${num >= 0 ? '+' : ''}${num.toFixed(1)}%`;
  };

  return (
    <div className="relative h-48 hologram-container" data-testid={testId}>
      <div className="hologram-chart w-full h-full rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl font-bold text-primary text-glow mb-2 font-orbitron" data-testid={`${testId}-total-value`}>
            {formatCurrency(portfolioMetrics?.totalValue)}
          </div>
          <p className="text-muted-foreground mb-4" data-testid={`${testId}-label`}>
            Total Portfolio Value
          </p>
          <div className="flex justify-center space-x-8 text-sm">
            <div className="text-center">
              <div className="text-green-400 font-semibold" data-testid={`${testId}-day-change`}>
                {formatPercentage(portfolioMetrics?.dayChangePercent)}
              </div>
              <div className="text-muted-foreground">24h Change</div>
            </div>
            <div className="text-center">
              <div className="text-primary font-semibold" data-testid={`${testId}-active-trades`}>
                {portfolioMetrics?.activeTrades || 0}
              </div>
              <div className="text-muted-foreground">Active Trades</div>
            </div>
            <div className="text-center">
              <div className="text-yellow-400 font-semibold" data-testid={`${testId}-success-rate`}>
                {portfolioMetrics?.successRate || 0}%
              </div>
              <div className="text-muted-foreground">Success Rate</div>
            </div>
          </div>
        </div>
        {/* Holographic ring effects */}
        <div className="absolute inset-0 border-2 border-primary/30 rounded-full animate-ping opacity-75"></div>
        <div className="absolute inset-4 border border-primary/50 rounded-full animate-pulse"></div>
      </div>
    </div>
  );
}
