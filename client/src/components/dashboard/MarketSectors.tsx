import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  Target,
  Activity
} from 'lucide-react';
import { SectorPerformance } from '../../../../shared/types/company';

export function MarketSectors() {
  const [selectedSector, setSelectedSector] = useState<SectorPerformance | null>(null);

  const { data: sectorData, isLoading } = useQuery<SectorPerformance[]>({
    queryKey: ['/api/sectors/performance'],
    refetchInterval: 60000, // Refresh every minute
    staleTime: 30000, // 30 second stale time
  });

  const formatPerformance = (performance: number) => {
    const sign = performance >= 0 ? '+' : '';
    return `${sign}${performance.toFixed(2)}%`;
  };

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e12) return `$${(marketCap / 1e12).toFixed(2)}T`;
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    return `$${marketCap.toLocaleString()}`;
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(1)}B`;
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(1)}M`;
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(1)}K`;
    return volume.toString();
  };

  const getPerformanceIcon = (performance: number) => {
    return performance >= 0 ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  const getPerformanceTextColor = (performance: number) => {
    if (performance >= 3) return 'text-green-400';
    if (performance >= 1) return 'text-green-300';
    if (performance >= 0) return 'text-yellow-400';
    if (performance >= -1) return 'text-orange-400';
    if (performance >= -3) return 'text-red-400';
    return 'text-red-500';
  };

  const getPerformanceBgColor = (performance: number) => {
    if (performance >= 3) return 'bg-green-500/20 border-green-500/40';
    if (performance >= 1) return 'bg-green-500/10 border-green-500/30';
    if (performance >= 0) return 'bg-yellow-500/10 border-yellow-500/30';
    if (performance >= -1) return 'bg-orange-500/10 border-orange-500/30';
    if (performance >= -3) return 'bg-red-500/10 border-red-500/30';
    return 'bg-red-500/20 border-red-500/40';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="bg-gray-900/50 border-blue-500/20">
          <CardHeader>
            <CardTitle className="text-blue-400 flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Market Sectors Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-24 bg-gray-800/50" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!sectorData || sectorData.length === 0) {
    return (
      <Card className="bg-gray-900/50 border-blue-500/20" data-testid="sectors-loading-card">
        <CardHeader>
          <CardTitle className="text-blue-400 flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Market Sectors Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-400 py-8">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No sector data available</p>
            <p className="text-sm">Market data is being processed</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sector Heat Map */}
      <Card className="bg-gray-900/50 border-blue-500/20" data-testid="sectors-heatmap-card">
        <CardHeader>
          <CardTitle className="text-blue-400 flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Market Sectors Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4" data-testid="sectors-grid">
            {sectorData.map((sector) => (
              <div
                key={sector.sector}
                className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:scale-105 ${getPerformanceBgColor(sector.performance)}`}
                onClick={() => setSelectedSector(sector)}
                data-testid={`sector-card-${sector.sector.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-white text-sm">
                    {sector.sector}
                  </h3>
                  {getPerformanceIcon(sector.performance)}
                </div>
                
                <div className="space-y-1">
                  <div className={`text-lg font-bold ${getPerformanceTextColor(sector.performance)}`}>
                    {formatPerformance(sector.performance)}
                  </div>
                  
                  <div className="text-xs text-gray-400">
                    Cap: {formatMarketCap(sector.marketCap)}
                  </div>
                  
                  <div className="text-xs text-gray-400">
                    Vol: {formatVolume(sector.volume)}
                  </div>
                  
                  <Badge 
                    variant="outline" 
                    className="text-xs mt-2"
                  >
                    {sector.representativeEtf}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Performance Summary */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Best Performing</p>
              <p className="text-green-400 font-semibold">
                {sectorData.length > 0 && 
                  sectorData.reduce((best, sector) => 
                    sector.performance > best.performance ? sector : best
                  ).sector
                }
              </p>
            </div>
            
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Worst Performing</p>
              <p className="text-red-400 font-semibold">
                {sectorData.length > 0 && 
                  sectorData.reduce((worst, sector) => 
                    sector.performance < worst.performance ? sector : worst
                  ).sector
                }
              </p>
            </div>
            
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Average Performance</p>
              <p className="text-white font-semibold">
                {sectorData.length > 0 && 
                  formatPerformance(
                    sectorData.reduce((sum, sector) => sum + sector.performance, 0) / sectorData.length
                  )
                }
              </p>
            </div>
            
            <div className="bg-gray-800/30 p-3 rounded">
              <p className="text-gray-400 text-sm">Positive Sectors</p>
              <p className="text-cyan-400 font-semibold">
                {sectorData.filter(s => s.performance >= 0).length} / {sectorData.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sector Detail */}
      {selectedSector && (
        <Card className="bg-gray-900/50 border-purple-500/20" data-testid="sector-detail-card">
          <CardHeader>
            <CardTitle className="text-purple-400 flex items-center gap-2">
              <Target className="h-5 w-5" />
              {selectedSector.sector} Sector Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sector Overview */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${getPerformanceBgColor(selectedSector.performance)}`}>
                    <div className={`text-2xl font-bold ${getPerformanceTextColor(selectedSector.performance)}`}>
                      {formatPerformance(selectedSector.performance)}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Performance Today</p>
                    <div className="flex items-center gap-2">
                      {getPerformanceIcon(selectedSector.performance)}
                      <span className="text-white font-semibold">
                        {selectedSector.performance >= 0 ? 'Gaining' : 'Declining'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Market Cap</p>
                    <p className="text-white font-semibold">
                      {formatMarketCap(selectedSector.marketCap)}
                    </p>
                  </div>
                  
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Volume</p>
                    <p className="text-white font-semibold">
                      {formatVolume(selectedSector.volume)}
                    </p>
                  </div>
                  
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">ETF Tracker</p>
                    <p className="text-cyan-400 font-semibold">
                      {selectedSector.representativeEtf}
                    </p>
                  </div>
                  
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Status</p>
                    <div className="flex items-center gap-1">
                      <Activity className="h-4 w-4 text-green-500" />
                      <span className="text-green-400 font-semibold text-sm">Active</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Top Gainers & Losers */}
              <div className="space-y-4">
                {/* Top Gainers */}
                <div>
                  <h4 className="text-green-400 font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Top Gainers
                  </h4>
                  <ScrollArea className="h-32">
                    <div className="space-y-2" data-testid="top-gainers-list">
                      {selectedSector.topGainers.length > 0 ? (
                        selectedSector.topGainers.map((company) => (
                          <div 
                            key={company.symbol}
                            className="flex items-center justify-between p-2 bg-green-500/10 rounded border border-green-500/20"
                            data-testid={`gainer-${company.symbol}`}
                          >
                            <div>
                              <span className="text-white font-semibold text-sm">{company.symbol}</span>
                              <p className="text-gray-400 text-xs truncate">{company.name}</p>
                            </div>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm">No top gainers data available</p>
                      )}
                    </div>
                  </ScrollArea>
                </div>

                {/* Top Losers */}
                <div>
                  <h4 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Top Losers
                  </h4>
                  <ScrollArea className="h-32">
                    <div className="space-y-2" data-testid="top-losers-list">
                      {selectedSector.topLosers.length > 0 ? (
                        selectedSector.topLosers.map((company) => (
                          <div 
                            key={company.symbol}
                            className="flex items-center justify-between p-2 bg-red-500/10 rounded border border-red-500/20"
                            data-testid={`loser-${company.symbol}`}
                          >
                            <div>
                              <span className="text-white font-semibold text-sm">{company.symbol}</span>
                              <p className="text-gray-400 text-xs truncate">{company.name}</p>
                            </div>
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm">No top losers data available</p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}