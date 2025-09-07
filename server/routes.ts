import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { webSocketService } from "./services/websocketService";
import { alphaVantageService } from "./services/alphaVantageService";
import { marketDataAggregator } from "./services/marketDataAggregator";
import { companyFundamentalsService } from "./services/companyFundamentalsService";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Protected user portfolio routes
  app.get('/api/user/portfolio', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let portfolio = await storage.getUserPortfolio(userId);
      
      // Create portfolio if it doesn't exist
      if (!portfolio) {
        portfolio = await storage.createUserPortfolio({
          userId,
          balance: "100000.00",
          totalValue: "100000.00",
          totalGainLoss: "0.00",
          totalGainLossPercent: "0.00"
        });
      }
      
      res.json(portfolio);
    } catch (error) {
      console.error("Error fetching user portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  app.get('/api/user/portfolio/holdings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const portfolio = await storage.getUserPortfolio(userId);
      
      if (!portfolio) {
        return res.json([]);
      }
      
      const holdings = await storage.getPortfolioHoldings(portfolio.id);
      res.json(holdings);
    } catch (error) {
      console.error("Error fetching portfolio holdings:", error);
      res.status(500).json({ message: "Failed to fetch holdings" });
    }
  });

  app.get('/api/user/portfolio/trades', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const portfolio = await storage.getUserPortfolio(userId);
      
      if (!portfolio) {
        return res.json([]);
      }
      
      const trades = await storage.getTradingHistory(portfolio.id);
      res.json(trades);
    } catch (error) {
      console.error("Error fetching trading history:", error);
      res.status(500).json({ message: "Failed to fetch trades" });
    }
  });

  app.post('/api/user/portfolio/trade', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { symbol, companyName, type, shares, price } = req.body;
      
      // Validate trade data
      if (!symbol || !companyName || !type || !shares || !price) {
        return res.status(400).json({ message: "Missing required trade data" });
      }
      
      if (type !== 'buy' && type !== 'sell') {
        return res.status(400).json({ message: "Trade type must be 'buy' or 'sell'" });
      }
      
      const portfolio = await storage.getUserPortfolio(userId);
      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }
      
      const totalAmount = parseFloat(shares) * parseFloat(price);
      
      // Check if user has enough balance for buy orders
      if (type === 'buy' && parseFloat(portfolio.balance || "0") < totalAmount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }
      
      // Check if user has enough shares for sell orders
      if (type === 'sell') {
        const holding = await storage.getPortfolioHolding(portfolio.id, symbol);
        if (!holding || parseFloat(holding.shares) < parseFloat(shares)) {
          return res.status(400).json({ message: "Insufficient shares" });
        }
      }
      
      // Execute the trade
      const trade = await storage.addTrade({
        portfolioId: portfolio.id,
        symbol,
        companyName,
        type,
        shares,
        price,
        totalAmount: totalAmount.toString()
      });
      
      // Update portfolio balance
      const newBalance = type === 'buy' 
        ? (parseFloat(portfolio.balance || "0") - totalAmount).toString()
        : (parseFloat(portfolio.balance || "0") + totalAmount).toString();
      
      await storage.updateUserPortfolio(portfolio.id, { balance: newBalance });
      
      // Update or create holding
      const existingHolding = await storage.getPortfolioHolding(portfolio.id, symbol);
      
      if (existingHolding) {
        const currentShares = parseFloat(existingHolding.shares);
        const newShares = type === 'buy' 
          ? currentShares + parseFloat(shares)
          : currentShares - parseFloat(shares);
        
        if (newShares <= 0) {
          // Remove holding if no shares left
          await storage.deleteHolding(portfolio.id, symbol);
        } else {
          // Update existing holding
          const avgCost = type === 'buy'
            ? ((currentShares * parseFloat(existingHolding.averageCost)) + totalAmount) / newShares
            : parseFloat(existingHolding.averageCost);
          
          await storage.createOrUpdateHolding({
            portfolioId: portfolio.id,
            symbol,
            companyName,
            shares: newShares.toString(),
            averageCost: avgCost.toString(),
            currentPrice: price,
            totalValue: (newShares * parseFloat(price)).toString(),
            gainLoss: ((newShares * parseFloat(price)) - (newShares * avgCost)).toString(),
            gainLossPercent: (((parseFloat(price) - avgCost) / avgCost) * 100).toString()
          });
        }
      } else if (type === 'buy') {
        // Create new holding for buy orders
        await storage.createOrUpdateHolding({
          portfolioId: portfolio.id,
          symbol,
          companyName,
          shares,
          averageCost: price,
          currentPrice: price,
          totalValue: totalAmount.toString(),
          gainLoss: "0.00",
          gainLossPercent: "0.00"
        });
      }
      
      res.json(trade);
    } catch (error) {
      console.error("Error executing trade:", error);
      res.status(500).json({ message: "Failed to execute trade" });
    }
  });
  // API Routes
  app.get("/api/agents", async (req, res) => {
    try {
      const agents = await storage.getAllAiAgents();
      res.json(agents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI agents" });
    }
  });

  app.get("/api/market-data", async (req, res) => {
    try {
      const marketData = await storage.getAllMarketData();
      res.json(marketData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  app.get("/api/portfolio-metrics", async (req, res) => {
    try {
      const metrics = await storage.getLatestPortfolioMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio metrics" });
    }
  });

  app.get("/api/system-metrics", async (req, res) => {
    try {
      const metrics = await storage.getLatestSystemMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system metrics" });
    }
  });

  app.get("/api/chart-data/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const { interval = '5min' } = req.query;
      const chartData = await marketDataAggregator.getIntradayData(symbol, interval as string);
      res.json(chartData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chart data" });
    }
  });

  app.get("/api/market-data/health", async (req, res) => {
    try {
      const healthCheck = await marketDataAggregator.healthCheck();
      const providerStatus = marketDataAggregator.getProviderStatus();
      res.json({
        ...healthCheck,
        providers: providerStatus
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get market data health status" });
    }
  });

  // Company search and fundamentals endpoints
  app.get("/api/companies/search", async (req, res) => {
    try {
      const { q: query, limit = '10' } = req.query;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }
      
      const results = await companyFundamentalsService.searchCompanies(query, parseInt(limit as string));
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Failed to search companies" });
    }
  });

  app.get("/api/companies/:symbol/profile", async (req, res) => {
    try {
      const { symbol } = req.params;
      const profile = await companyFundamentalsService.getCompanyProfile(symbol.toUpperCase());
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch company profile" });
    }
  });

  app.get("/api/sectors/performance", async (req, res) => {
    try {
      const sectorData = await companyFundamentalsService.getSectorPerformance();
      res.json(sectorData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sector performance" });
    }
  });

  app.get("/api/companies/symbols", async (req, res) => {
    try {
      const symbols = companyFundamentalsService.getAllSymbols();
      res.json(symbols);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch company symbols" });
    }
  });

  app.get("/api/sectors/:sector/companies", async (req, res) => {
    try {
      const { sector } = req.params;
      const companies = companyFundamentalsService.getCompaniesBySector(sector);
      res.json(companies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch companies by sector" });
    }
  });

  app.get("/api/companies/watchlist", async (req, res) => {
    try {
      const { symbols } = req.query;
      if (!symbols || typeof symbols !== 'string') {
        return res.json([]);
      }
      
      const symbolList = symbols.split(',');
      const watchlistData = await Promise.allSettled(
        symbolList.map(async (symbol) => {
          try {
            const [profile, quote] = await Promise.all([
              companyFundamentalsService.getCompanyProfile(symbol),
              marketDataAggregator.getQuote(symbol)
            ]);
            
            return {
              ...profile,
              currentPrice: quote.price,
              changePercent: quote.changePercent
            };
          } catch (error) {
            console.error(`Error fetching watchlist data for ${symbol}:`, error);
            // Return basic data if individual symbol fails
            return {
              symbol,
              name: `${symbol} Corporation`,
              sector: 'Unknown',
              source: 'local' as const,
              lastUpdated: new Date().toISOString(),
              currentPrice: 0,
              changePercent: 0
            };
          }
        })
      );
      
      const validData = watchlistData
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
        .map(result => result.value);
      
      res.json(validData);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
      res.status(500).json({ error: "Failed to fetch watchlist data" });
    }
  });

  app.post("/api/agents/:id/update", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updatedAgent = await storage.updateAiAgent(id, updates);
      
      if (!updatedAgent) {
        return res.status(404).json({ error: "Agent not found" });
      }
      
      res.json(updatedAgent);
    } catch (error) {
      res.status(500).json({ error: "Failed to update agent" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);
  
  // Initialize WebSocket service
  webSocketService.initialize(httpServer);

  return httpServer;
}
