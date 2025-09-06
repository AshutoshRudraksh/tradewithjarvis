import { useQuery } from '@tanstack/react-query';
import { MarketData, PortfolioMetrics, SystemMetrics, AiAgent } from '@/types/market';

export function useMarketData() {
  const marketDataQuery = useQuery<MarketData[]>({
    queryKey: ['/api/market-data'],
    refetchInterval: 5000, // Refetch every 5 seconds as fallback
  });

  const portfolioMetricsQuery = useQuery<PortfolioMetrics>({
    queryKey: ['/api/portfolio-metrics'],
    refetchInterval: 5000,
  });

  const systemMetricsQuery = useQuery<SystemMetrics>({
    queryKey: ['/api/system-metrics'],
    refetchInterval: 5000,
  });

  const aiAgentsQuery = useQuery<AiAgent[]>({
    queryKey: ['/api/agents'],
    refetchInterval: 10000, // Less frequent updates for agents
  });

  const getAssetBySymbol = (symbol: string) => {
    return marketDataQuery.data?.find(
      asset => asset.symbol === symbol || asset.symbol.includes(symbol)
    );
  };

  const getTopGainers = () => {
    if (!marketDataQuery.data) return [];
    return marketDataQuery.data
      .filter(asset => parseFloat(asset.changePercent) > 0)
      .sort((a, b) => parseFloat(b.changePercent) - parseFloat(a.changePercent))
      .slice(0, 5);
  };

  const getTopLosers = () => {
    if (!marketDataQuery.data) return [];
    return marketDataQuery.data
      .filter(asset => parseFloat(asset.changePercent) < 0)
      .sort((a, b) => parseFloat(a.changePercent) - parseFloat(b.changePercent))
      .slice(0, 5);
  };

  return {
    marketData: marketDataQuery.data || [],
    portfolioMetrics: portfolioMetricsQuery.data,
    systemMetrics: systemMetricsQuery.data,
    aiAgents: aiAgentsQuery.data || [],
    isLoading: marketDataQuery.isLoading || portfolioMetricsQuery.isLoading,
    error: marketDataQuery.error || portfolioMetricsQuery.error,
    getAssetBySymbol,
    getTopGainers,
    getTopLosers,
  };
}
