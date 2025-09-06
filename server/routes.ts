import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { webSocketService } from "./services/websocketService";
import { alphaVantageService } from "./services/alphaVantageService";
import { marketDataAggregator } from "./services/marketDataAggregator";

export async function registerRoutes(app: Express): Promise<Server> {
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
