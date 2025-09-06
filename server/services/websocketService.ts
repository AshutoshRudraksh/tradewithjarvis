import { WebSocket, WebSocketServer } from 'ws';
import { storage } from '../storage';
import { alphaVantageService } from './alphaVantageService';
import { marketDataAggregator } from './marketDataAggregator';

interface WebSocketMessage {
  type: string;
  data?: any;
}

export class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();
  private updateInterval: NodeJS.Timeout | null = null;

  initialize(server: any) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    
    this.wss.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket connection established');
      this.clients.add(ws);
      
      // Send initial data to new client
      this.sendInitialData(ws);
      
      ws.on('message', (message: string) => {
        try {
          const parsedMessage: WebSocketMessage = JSON.parse(message);
          this.handleMessage(ws, parsedMessage);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });
      
      ws.on('close', () => {
        console.log('WebSocket connection closed');
        this.clients.delete(ws);
      });
      
      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });
    });

    // Start real-time data updates
    this.startRealTimeUpdates();
    
    console.log('WebSocket server initialized on /ws');
  }

  private async sendInitialData(ws: WebSocket) {
    try {
      // Send AI agents data
      const agents = await storage.getAllAiAgents();
      this.sendToClient(ws, { type: 'ai-agents', data: agents });
      
      // Send market data
      const marketData = await storage.getAllMarketData();
      this.sendToClient(ws, { type: 'market-data', data: marketData });
      
      // Send portfolio metrics
      const portfolio = await storage.getLatestPortfolioMetrics();
      this.sendToClient(ws, { type: 'portfolio-metrics', data: portfolio });
      
      // Send system metrics
      const system = await storage.getLatestSystemMetrics();
      this.sendToClient(ws, { type: 'system-metrics', data: system });
    } catch (error) {
      console.error('Error sending initial data:', error);
    }
  }

  private handleMessage(ws: WebSocket, message: WebSocketMessage) {
    switch (message.type) {
      case 'subscribe':
        // Handle subscription requests
        console.log('Client subscribed to updates');
        break;
      case 'get-chart-data':
        this.handleChartDataRequest(ws, message.data);
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private async handleChartDataRequest(ws: WebSocket, data: any) {
    try {
      const { symbol, interval } = data;
      const chartData = await marketDataAggregator.getIntradayData(symbol, interval);
      this.sendToClient(ws, { 
        type: 'chart-data', 
        data: { symbol, chartData } 
      });
    } catch (error) {
      console.error('Error handling chart data request:', error);
    }
  }

  private startRealTimeUpdates() {
    // Update every 30 seconds to conserve API calls
    this.updateInterval = setInterval(async () => {
      await this.updateMarketData();
      await this.updateSystemMetrics();
      await this.updatePortfolioMetrics();
    }, 30000);
  }

  private async updateMarketData() {
    try {
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA'];
      const cryptoSymbols = ['BTC', 'ETH', 'ADA', 'SOL'];
      
      // Get bulk quotes efficiently using aggregator
      const allSymbols = [...symbols, ...cryptoSymbols];
      console.log('Updating market data for symbols:', allSymbols);
      
      // Update stock data using aggregator
      for (const symbol of symbols) {
        try {
          const quote = await marketDataAggregator.getQuote(symbol);
          console.log(`Updated ${symbol}: $${quote.price} (${quote.changePercent}%) from ${quote.source}`);
          
          await storage.createOrUpdateMarketData({
            symbol: quote.symbol,
            name: this.getCompanyName(symbol),
            price: quote.price.toString(),
            change: quote.change.toString(),
            changePercent: quote.changePercent.toString(),
            volume: quote.volume.toString(),
            marketCap: (quote.price * quote.volume * 1000).toString()
          });
        } catch (error) {
          console.error(`Failed to update ${symbol}:`, error);
        }
      }
      
      // Update crypto data (fallback to Alpha Vantage for crypto since Polygon's crypto requires paid plan)
      for (const symbol of cryptoSymbols) {
        try {
          const quote = await alphaVantageService.getCryptoQuote(symbol);
          await storage.createOrUpdateMarketData({
            symbol: quote.symbol,
            name: this.getCryptoName(symbol),
            price: quote.price.toString(),
            change: quote.change.toString(),
            changePercent: quote.changePercent.toString(),
            volume: "0",
            marketCap: "0"
          });
        } catch (error) {
          console.error(`Failed to update crypto ${symbol}:`, error);
        }
      }
      
      // Broadcast updated market data
      const marketData = await storage.getAllMarketData();
      this.broadcast({ type: 'market-data', data: marketData });
      
      // Log aggregator status for monitoring
      const status = await marketDataAggregator.healthCheck();
      console.log(`Market data aggregator status: ${status.status}`);
    } catch (error) {
      console.error('Error updating market data:', error);
    }
  }

  private async updateSystemMetrics() {
    try {
      // Simulate system metrics updates
      const currentMetrics = await storage.getLatestSystemMetrics();
      if (currentMetrics) {
        const updatedMetrics = {
          cpuUsage: (Math.random() * 40 + 20).toFixed(1),
          memoryUsage: (Math.random() * 30 + 40).toFixed(1),
          networkIO: (Math.random() * 40 + 60).toFixed(1),
          websocketConnections: this.clients.size,
          updatesPerMinute: Math.floor(Math.random() * 2000 + 9000),
          cacheHitRate: (Math.random() * 5 + 95).toFixed(1)
        };
        
        await storage.updateSystemMetrics(updatedMetrics);
        this.broadcast({ type: 'system-metrics', data: await storage.getLatestSystemMetrics() });
      }
    } catch (error) {
      console.error('Error updating system metrics:', error);
    }
  }

  private async updatePortfolioMetrics() {
    try {
      const currentMetrics = await storage.getLatestPortfolioMetrics();
      if (currentMetrics) {
        // Simulate portfolio changes
        const baseValue = parseFloat(currentMetrics.totalValue);
        const variation = (Math.random() - 0.5) * 0.01; // Small variations
        const newValue = baseValue * (1 + variation);
        const dayChange = ((newValue - baseValue) / baseValue) * 100;
        
        const updatedMetrics = {
          totalValue: newValue.toFixed(2),
          dayChange: dayChange.toFixed(1),
          dayChangePercent: dayChange.toFixed(1),
          activeTrades: Math.floor(Math.random() * 100 + 800),
          successRate: (Math.random() * 5 + 95).toFixed(1),
          winRate: (Math.random() * 10 + 75).toFixed(1),
          riskScore: (Math.random() * 2 + 2).toFixed(1)
        };
        
        await storage.updatePortfolioMetrics(updatedMetrics);
        this.broadcast({ type: 'portfolio-metrics', data: await storage.getLatestPortfolioMetrics() });
      }
    } catch (error) {
      console.error('Error updating portfolio metrics:', error);
    }
  }

  private sendToClient(ws: WebSocket, message: WebSocketMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private broadcast(message: WebSocketMessage) {
    const messageStr = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  private getCompanyName(symbol: string): string {
    const names: Record<string, string> = {
      'AAPL': 'Apple Inc.',
      'GOOGL': 'Alphabet Inc.',
      'MSFT': 'Microsoft Corp.',
      'TSLA': 'Tesla Inc.',
      'NVDA': 'NVIDIA Corp.'
    };
    return names[symbol] || symbol;
  }

  private getCryptoName(symbol: string): string {
    const names: Record<string, string> = {
      'BTC': 'Bitcoin',
      'ETH': 'Ethereum',
      'ADA': 'Cardano',
      'SOL': 'Solana'
    };
    return names[symbol] || symbol;
  }

  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    
    if (this.wss) {
      this.wss.close();
    }
  }
}

export const webSocketService = new WebSocketService();
