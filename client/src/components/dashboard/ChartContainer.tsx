import { Card } from '@/components/ui/card';
import { ArrowUp, ArrowDown, Bot } from 'lucide-react';

interface ChartContainerProps {
  title: string;
  value?: string;
  subtitle?: string;
  isPositive?: boolean;
  testId: string;
  isAnalytics?: boolean;
  isPrediction?: boolean;
  isSentiment?: boolean;
}

export default function ChartContainer({
  title,
  value,
  subtitle,
  isPositive,
  testId,
  isAnalytics,
  isPrediction,
  isSentiment
}: ChartContainerProps) {
  const renderCandlestickChart = () => (
    <div className="relative h-40 bg-gradient-to-t from-primary/10 to-transparent rounded">
      <div className="absolute bottom-0 left-0 w-full h-full flex items-end justify-between px-2">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className={`w-1 ${i % 3 === 0 ? 'bg-red-400' : 'bg-green-400'} rounded-t ${
              i === 11 ? 'animate-pulse-glow' : ''
            }`}
            style={{ height: `${Math.random() * 80 + 20}%` }}
          />
        ))}
      </div>
    </div>
  );

  const renderAnalyticsChart = () => (
    <div className="grid grid-cols-2 gap-4 h-32">
      <div className="bg-primary/10 rounded p-3 space-y-2">
        <div className="flex justify-between text-xs">
          <span>RSI</span>
          <span className="text-primary">64.2</span>
        </div>
        <div className="w-full bg-muted h-1 rounded">
          <div className="w-3/5 bg-primary h-1 rounded"></div>
        </div>
        <div className="flex justify-between text-xs">
          <span>MACD</span>
          <span className="text-green-400">+0.23</span>
        </div>
        <div className="flex justify-between text-xs">
          <span>BB</span>
          <span className="text-yellow-400">Mid</span>
        </div>
      </div>
      <div className="relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-16 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded animate-data-flow"></div>
        </div>
      </div>
    </div>
  );

  const renderPredictionChart = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
        <span className="text-sm">Bullish Signal</span>
        <div className="flex items-center">
          <div className="w-16 h-1 bg-muted rounded mr-2">
            <div className="w-3/4 h-1 bg-green-400 rounded"></div>
          </div>
          <span className="text-xs text-green-400">75%</span>
        </div>
      </div>
      <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
        <span className="text-sm">Trend Reversal</span>
        <div className="flex items-center">
          <div className="w-16 h-1 bg-muted rounded mr-2">
            <div className="w-1/3 h-1 bg-red-400 rounded"></div>
          </div>
          <span className="text-xs text-red-400">33%</span>
        </div>
      </div>
      <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
        <span className="text-sm">Volume Spike</span>
        <div className="flex items-center">
          <div className="w-16 h-1 bg-muted rounded mr-2">
            <div className="w-5/6 h-1 bg-yellow-400 rounded"></div>
          </div>
          <span className="text-xs text-yellow-400">85%</span>
        </div>
      </div>
    </div>
  );

  const renderSentimentChart = () => (
    <>
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-green-500/20 p-2 rounded text-center">
          <div className="text-lg font-bold text-green-400">67%</div>
          <div className="text-xs text-muted-foreground">Bullish</div>
        </div>
        <div className="bg-yellow-500/20 p-2 rounded text-center">
          <div className="text-lg font-bold text-yellow-400">23%</div>
          <div className="text-xs text-muted-foreground">Neutral</div>
        </div>
        <div className="bg-red-500/20 p-2 rounded text-center">
          <div className="text-lg font-bold text-red-400">10%</div>
          <div className="text-xs text-muted-foreground">Bearish</div>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Social Volume</span>
          <span className="text-primary">147K mentions</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Fear & Greed</span>
          <span className="text-green-400">76 (Greed)</span>
        </div>
      </div>
    </>
  );

  return (
    <Card className="chart-container p-4 rounded-lg h-64" data-testid={testId}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold" data-testid={`${testId}-title`}>{title}</h3>
        <div className="flex items-center space-x-2">
          {value && (
            <>
              <span className="text-lg font-bold text-primary" data-testid={`${testId}-value`}>
                {value}
              </span>
              {isPositive !== undefined && (
                isPositive ? (
                  <ArrowUp className="text-green-400 h-4 w-4" />
                ) : (
                  <ArrowDown className="text-red-400 h-4 w-4" />
                )
              )}
            </>
          )}
          {subtitle && (
            <div className="text-xs text-primary" data-testid={`${testId}-subtitle`}>
              {subtitle.includes('AI') && <Bot className="inline h-3 w-3 mr-1" />}
              {subtitle}
            </div>
          )}
        </div>
      </div>
      
      <div data-testid={`${testId}-content`}>
        {isSentiment && renderSentimentChart()}
        {isPrediction && renderPredictionChart()}
        {isAnalytics && renderAnalyticsChart()}
        {!isSentiment && !isPrediction && !isAnalytics && renderCandlestickChart()}
      </div>
    </Card>
  );
}
