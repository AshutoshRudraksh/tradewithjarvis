import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Search, Plus, TrendingUp, TrendingDown, Building } from 'lucide-react';
import { CompanySearchResult, CompanyProfile } from '../../../../shared/types/company';

interface WatchlistCompany extends CompanyProfile {
  currentPrice?: number;
  changePercent?: number;
}

export function TopMarketCompanies() {
  const [searchQuery, setSearchQuery] = useState('');
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const { toast } = useToast();

  // Search companies with debounce effect
  const [debouncedQuery, setDebouncedQuery] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchResults, isLoading: isSearching } = useQuery<CompanySearchResult[]>({
    queryKey: ['/api/companies/search', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery) return [];
      const response = await fetch(`/api/companies/search?q=${encodeURIComponent(debouncedQuery)}&limit=10`);
      if (!response.ok) throw new Error('Failed to search companies');
      return response.json();
    },
    enabled: debouncedQuery.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: watchlistData, isLoading: isWatchlistLoading } = useQuery<WatchlistCompany[]>({
    queryKey: ['/api/companies/watchlist', watchlist.join(',')],
    queryFn: async () => {
      if (watchlist.length === 0) return [];
      const response = await fetch(`/api/companies/watchlist?symbols=${watchlist.join(',')}`);
      if (!response.ok) throw new Error('Failed to fetch watchlist');
      return response.json();
    },
    enabled: watchlist.length > 0,
    refetchInterval: 30000, // Refresh every 30 seconds
    select: (data) => data || []
  });

  const { data: companyProfile, isLoading: isProfileLoading } = useQuery<CompanyProfile>({
    queryKey: ['/api/companies', selectedCompany?.symbol, 'profile'],
    enabled: !!selectedCompany?.symbol,
    staleTime: 5 * 60 * 1000,
  });

  // Load watchlist from localStorage on mount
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

  // Save watchlist to localStorage
  const saveWatchlist = (newWatchlist: string[]) => {
    setWatchlist(newWatchlist);
    localStorage.setItem('trading-watchlist', JSON.stringify(newWatchlist));
  };

  const addToWatchlist = (symbol: string) => {
    if (!watchlist.includes(symbol)) {
      const newWatchlist = [...watchlist, symbol];
      saveWatchlist(newWatchlist);
      toast({
        title: "Added to Watchlist",
        description: `${symbol} has been added to your watchlist`,
      });
    }
  };

  const removeFromWatchlist = (symbol: string) => {
    const newWatchlist = watchlist.filter(s => s !== symbol);
    saveWatchlist(newWatchlist);
    toast({
      title: "Removed from Watchlist",
      description: `${symbol} has been removed from your watchlist`,
    });
  };

  const formatPrice = (price: number | undefined) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price);
  };

  const formatMarketCap = (marketCap: number | undefined) => {
    if (!marketCap) return 'N/A';
    if (marketCap >= 1e12) return `$${(marketCap / 1e12).toFixed(2)}T`;
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    return `$${marketCap.toLocaleString()}`;
  };

  const getChangeIcon = (changePercent: number | undefined) => {
    if (!changePercent) return null;
    return changePercent >= 0 ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  const getChangeColor = (changePercent: number | undefined) => {
    if (!changePercent) return 'text-gray-500';
    return changePercent >= 0 ? 'text-green-500' : 'text-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Company Search */}
      <Card className="bg-gray-900/50 border-cyan-500/20" data-testid="company-search-card">
        <CardHeader>
          <CardTitle className="text-cyan-400 flex items-center gap-2">
            <Search className="h-5 w-5" />
            Company Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search companies by symbol or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-400"
              data-testid="input-company-search"
            />
          </div>
          
          {/* Search Results */}
          {isSearching && (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 bg-gray-800/50" />
              ))}
            </div>
          )}
          
          {searchResults && searchResults.length > 0 && (
            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto" data-testid="search-results">
              {searchResults.map((company: CompanySearchResult) => (
                <div
                  key={company.symbol}
                  className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg hover:bg-gray-700/30 transition-colors cursor-pointer"
                  onClick={() => setSelectedCompany({
                    ...company,
                    sector: company.sector || 'Unknown',
                    source: 'local' as const,
                    lastUpdated: new Date().toISOString()
                  })}
                  data-testid={`search-result-${company.symbol}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{company.symbol}</span>
                      <Badge variant="outline" className="text-xs">
                        {company.exchange || 'N/A'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-400 truncate">{company.name}</p>
                    {company.sector && (
                      <p className="text-xs text-cyan-400">{company.sector}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {company.marketCap && (
                      <span className="text-sm text-gray-300">
                        {formatMarketCap(company.marketCap)}
                      </span>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToWatchlist(company.symbol);
                      }}
                      disabled={watchlist.includes(company.symbol)}
                      data-testid={`button-add-watchlist-${company.symbol}`}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {debouncedQuery && searchResults && searchResults.length === 0 && !isSearching && (
            <div className="mt-4 text-center text-gray-400">
              No companies found for "{debouncedQuery}"
            </div>
          )}
        </CardContent>
      </Card>

      {/* Company Profile Detail */}
      {selectedCompany && (
        <Card className="bg-gray-900/50 border-purple-500/20" data-testid="company-profile-card">
          <CardHeader>
            <CardTitle className="text-purple-400 flex items-center gap-2">
              <Building className="h-5 w-5" />
              Company Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isProfileLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 bg-gray-800/50" />
                <Skeleton className="h-16 bg-gray-800/50" />
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-12 bg-gray-800/50" />
                  <Skeleton className="h-12 bg-gray-800/50" />
                </div>
              </div>
            ) : companyProfile ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {companyProfile.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-cyan-400 font-mono">
                        {companyProfile.symbol}
                      </span>
                      <Badge variant="outline">{companyProfile.exchange}</Badge>
                      <Badge className="bg-purple-600">{companyProfile.sector}</Badge>
                    </div>
                  </div>
                  <Button
                    onClick={() => addToWatchlist(companyProfile.symbol)}
                    disabled={watchlist.includes(companyProfile.symbol)}
                    data-testid={`button-add-to-watchlist-${companyProfile.symbol}`}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add to Watchlist
                  </Button>
                </div>

                {companyProfile.description && (
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {companyProfile.description}
                  </p>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Market Cap</p>
                    <p className="text-white font-semibold">
                      {formatMarketCap(companyProfile.marketCap)}
                    </p>
                  </div>
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Industry</p>
                    <p className="text-white font-semibold text-sm">
                      {companyProfile.industry || 'N/A'}
                    </p>
                  </div>
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Employees</p>
                    <p className="text-white font-semibold">
                      {companyProfile.employees?.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <div className="bg-gray-800/30 p-3 rounded">
                    <p className="text-gray-400 text-sm">Source</p>
                    <p className="text-white font-semibold capitalize">
                      {companyProfile.source}
                    </p>
                  </div>
                </div>

                {companyProfile.fundamentals && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                    {companyProfile.fundamentals.peRatio && (
                      <div className="bg-gray-800/30 p-3 rounded">
                        <p className="text-gray-400 text-sm">P/E Ratio</p>
                        <p className="text-white font-semibold">
                          {companyProfile.fundamentals.peRatio.toFixed(2)}
                        </p>
                      </div>
                    )}
                    {companyProfile.fundamentals.revenue && (
                      <div className="bg-gray-800/30 p-3 rounded">
                        <p className="text-gray-400 text-sm">Revenue</p>
                        <p className="text-white font-semibold">
                          {formatMarketCap(companyProfile.fundamentals.revenue)}
                        </p>
                      </div>
                    )}
                    {companyProfile.fundamentals.dividendYield && (
                      <div className="bg-gray-800/30 p-3 rounded">
                        <p className="text-gray-400 text-sm">Dividend Yield</p>
                        <p className="text-white font-semibold">
                          {(companyProfile.fundamentals.dividendYield * 100).toFixed(2)}%
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Watchlist */}
      <Card className="bg-gray-900/50 border-green-500/20" data-testid="watchlist-card">
        <CardHeader>
          <CardTitle className="text-green-400 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Your Watchlist ({watchlist.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {watchlist.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Your watchlist is empty</p>
              <p className="text-sm">Search and add companies to track them</p>
            </div>
          ) : isWatchlistLoading ? (
            <div className="space-y-3">
              {watchlist.map((symbol) => (
                <Skeleton key={symbol} className="h-16 bg-gray-800/50" />
              ))}
            </div>
          ) : (
            <div className="space-y-3" data-testid="watchlist-items">
              {watchlist.map((symbol) => {
                const companyData = watchlistData?.find(c => c.symbol === symbol);
                return (
                  <div
                    key={symbol}
                    className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg hover:bg-gray-700/30 transition-colors"
                    data-testid={`watchlist-item-${symbol}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{symbol}</span>
                        {companyData?.sector && (
                          <Badge variant="outline" className="text-xs">
                            {companyData.sector}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">
                        {companyData?.name || 'Loading...'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-white font-semibold">
                          {formatPrice(companyData?.currentPrice)}
                        </p>
                        <div className={`flex items-center gap-1 text-sm ${getChangeColor(companyData?.changePercent)}`}>
                          {getChangeIcon(companyData?.changePercent)}
                          {companyData?.changePercent ? 
                            `${companyData.changePercent > 0 ? '+' : ''}${companyData.changePercent.toFixed(2)}%` : 
                            'N/A'
                          }
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeFromWatchlist(symbol)}
                        className="text-red-400 border-red-400 hover:bg-red-400/10"
                        data-testid={`button-remove-watchlist-${symbol}`}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}