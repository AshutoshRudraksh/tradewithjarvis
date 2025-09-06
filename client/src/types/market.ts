export interface MarketData {
  id: string;
  symbol: string;
  name: string;
  price: string;
  change: string;
  changePercent: string;
  volume: string;
  marketCap: string;
  lastUpdated: string;
}

export interface AiAgent {
  id: string;
  name: string;
  type: 'Active' | 'Learning' | 'Executing' | 'Streaming' | 'Dormant';
  status: 'online' | 'offline' | 'learning' | 'executing';
  performance: string;
  lastActivity: string;
  isActive: boolean;
  orders: number;
}

export interface PortfolioMetrics {
  id: string;
  totalValue: string;
  dayChange: string;
  dayChangePercent: string;
  activeTrades: number;
  successRate: string;
  winRate: string;
  riskScore: string;
  lastUpdated: string;
}

export interface SystemMetrics {
  id: string;
  cpuUsage: string;
  memoryUsage: string;
  networkIO: string;
  websocketConnections: number;
  updatesPerMinute: number;
  cacheHitRate: string;
  lastUpdated: string;
}

export interface ChartDataPoint {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface WebSocketMessage {
  type: 'ai-agents' | 'market-data' | 'portfolio-metrics' | 'system-metrics' | 'chart-data' | 'subscribe';
  data?: any;
}
