import { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { ArrowUp, ArrowDown, Circle } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value?: string;
  change?: string;
  isPositive?: boolean;
  subtitle?: string;
  icon?: ReactNode;
  customContent?: ReactNode;
  testId: string;
}

export default function MetricCard({
  title,
  value,
  change,
  isPositive,
  subtitle,
  icon,
  customContent,
  testId
}: MetricCardProps) {
  return (
    <Card className="metric-card p-4 rounded-lg h-full" data-testid={testId}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-muted-foreground" data-testid={`${testId}-title`}>
          {title}
        </h3>
        <div className="flex items-center space-x-2">
          {icon}
          {subtitle && (
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" data-testid={`${testId}-indicator`}></div>
          )}
        </div>
      </div>
      
      {value && (
        <div className="text-2xl font-bold text-primary mb-1" data-testid={`${testId}-value`}>
          {value}
        </div>
      )}
      
      {change && (
        <div className="flex items-center text-sm" data-testid={`${testId}-change`}>
          <span className={isPositive ? 'text-green-400' : 'text-red-400'}>
            {isPositive ? '+' : ''}{change}%
          </span>
          {isPositive ? (
            <ArrowUp className="text-green-400 ml-1 h-3 w-3" />
          ) : (
            <ArrowDown className="text-red-400 ml-1 h-3 w-3" />
          )}
        </div>
      )}
      
      {subtitle && (
        <div className="mt-3 text-xs text-muted-foreground" data-testid={`${testId}-subtitle`}>
          {subtitle}
        </div>
      )}
      
      {customContent && (
        <div data-testid={`${testId}-custom-content`}>
          {customContent}
        </div>
      )}
    </Card>
  );
}
