import { 
  type User, 
  type UpsertUser,
  type InsertUser, 
  type UserPortfolio,
  type InsertUserPortfolio,
  type PortfolioHolding,
  type InsertPortfolioHolding,
  type TradingHistory,
  type InsertTradingHistory,
  type AiAgent, 
  type InsertAiAgent,
  type MarketData,
  type InsertMarketData,
  type PortfolioMetrics,
  type InsertPortfolioMetrics,
  type SystemMetrics,
  type InsertSystemMetrics
} from "@shared/schema";
import { db } from "./db";
import { 
  users, 
  userPortfolios, 
  portfolioHoldings, 
  tradingHistory, 
  aiAgents, 
  marketData, 
  portfolioMetrics, 
  systemMetrics 
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Portfolio operations
  getUserPortfolio(userId: string): Promise<UserPortfolio | undefined>;
  createUserPortfolio(portfolio: InsertUserPortfolio): Promise<UserPortfolio>;
  updateUserPortfolio(portfolioId: string, updates: Partial<UserPortfolio>): Promise<UserPortfolio | undefined>;
  
  // Portfolio holdings operations
  getPortfolioHoldings(portfolioId: string): Promise<PortfolioHolding[]>;
  getPortfolioHolding(portfolioId: string, symbol: string): Promise<PortfolioHolding | undefined>;
  createOrUpdateHolding(holding: InsertPortfolioHolding): Promise<PortfolioHolding>;
  deleteHolding(portfolioId: string, symbol: string): Promise<boolean>;
  
  // Trading history operations
  getTradingHistory(portfolioId: string): Promise<TradingHistory[]>;
  addTrade(trade: InsertTradingHistory): Promise<TradingHistory>;
  
  // AI Agent operations
  getAllAiAgents(): Promise<AiAgent[]>;
  getAiAgent(id: string): Promise<AiAgent | undefined>;
  createAiAgent(agent: InsertAiAgent): Promise<AiAgent>;
  updateAiAgent(id: string, updates: Partial<AiAgent>): Promise<AiAgent | undefined>;
  
  // Market Data operations
  getAllMarketData(): Promise<MarketData[]>;
  getMarketDataBySymbol(symbol: string): Promise<MarketData | undefined>;
  createOrUpdateMarketData(data: InsertMarketData): Promise<MarketData>;
  
  // Portfolio Metrics operations
  getLatestPortfolioMetrics(): Promise<PortfolioMetrics | undefined>;
  createPortfolioMetrics(metrics: InsertPortfolioMetrics): Promise<PortfolioMetrics>;
  updatePortfolioMetrics(metrics: InsertPortfolioMetrics): Promise<PortfolioMetrics>;
  
  // System Metrics operations
  getLatestSystemMetrics(): Promise<SystemMetrics | undefined>;
  createSystemMetrics(metrics: InsertSystemMetrics): Promise<SystemMetrics>;
  updateSystemMetrics(metrics: InsertSystemMetrics): Promise<SystemMetrics>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize with default data
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    try {
      // Check if AI agents already exist
      const existingAgents = await this.getAllAiAgents();
      if (existingAgents.length === 0) {
        // Create default AI agents
        const defaultAgents: InsertAiAgent[] = [
          { name: "Markes", type: "Active", status: "online", performance: "85.4", isActive: true, orders: 12 },
          { name: "Neural Trader", type: "Learning", status: "learning", performance: "72.1", isActive: true, orders: 0 },
          { name: "Quantum Executor", type: "Executing", status: "executing", performance: "91.2", isActive: true, orders: 8 },
          { name: "Stream Monitor", type: "Streaming", status: "online", performance: "95.8", isActive: true, orders: 0 },
          { name: "Backup Agent", type: "Dormant", status: "offline", performance: "0", isActive: false, orders: 0 },
        ];

        for (const agent of defaultAgents) {
          await this.createAiAgent(agent);
        }
      }

      // Initialize portfolio metrics if not exists
      const existingPortfolioMetrics = await this.getLatestPortfolioMetrics();
      if (!existingPortfolioMetrics) {
        await this.updatePortfolioMetrics({
          totalValue: "2400000.00",
          dayChange: "18.7",
          dayChangePercent: "18.7",
          activeTrades: 847,
          successRate: "98.2",
          winRate: "82.0",
          riskScore: "3.2"
        });
      }

      // Initialize system metrics if not exists
      const existingSystemMetrics = await this.getLatestSystemMetrics();
      if (!existingSystemMetrics) {
        await this.updateSystemMetrics({
          cpuUsage: "34.0",
          memoryUsage: "52.0",
          networkIO: "78.0",
          websocketConnections: 1247,
          updatesPerMinute: 10200,
          cacheHitRate: "99.8"
        });
      }
    } catch (error) {
      console.error("Error initializing default data:", error);
    }
  }

  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Portfolio operations
  async getUserPortfolio(userId: string): Promise<UserPortfolio | undefined> {
    const [portfolio] = await db.select().from(userPortfolios).where(eq(userPortfolios.userId, userId));
    return portfolio;
  }

  async createUserPortfolio(portfolio: InsertUserPortfolio): Promise<UserPortfolio> {
    const [newPortfolio] = await db.insert(userPortfolios).values(portfolio).returning();
    return newPortfolio;
  }

  async updateUserPortfolio(portfolioId: string, updates: Partial<UserPortfolio>): Promise<UserPortfolio | undefined> {
    const [updated] = await db
      .update(userPortfolios)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userPortfolios.id, portfolioId))
      .returning();
    return updated;
  }

  // Portfolio holdings operations
  async getPortfolioHoldings(portfolioId: string): Promise<PortfolioHolding[]> {
    return await db.select().from(portfolioHoldings).where(eq(portfolioHoldings.portfolioId, portfolioId));
  }

  async getPortfolioHolding(portfolioId: string, symbol: string): Promise<PortfolioHolding | undefined> {
    const [holding] = await db
      .select()
      .from(portfolioHoldings)
      .where(and(eq(portfolioHoldings.portfolioId, portfolioId), eq(portfolioHoldings.symbol, symbol)));
    return holding;
  }

  async createOrUpdateHolding(holding: InsertPortfolioHolding): Promise<PortfolioHolding> {
    const [result] = await db
      .insert(portfolioHoldings)
      .values(holding)
      .onConflictDoUpdate({
        target: [portfolioHoldings.portfolioId, portfolioHoldings.symbol],
        set: {
          ...holding,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async deleteHolding(portfolioId: string, symbol: string): Promise<boolean> {
    const result = await db
      .delete(portfolioHoldings)
      .where(and(eq(portfolioHoldings.portfolioId, portfolioId), eq(portfolioHoldings.symbol, symbol)));
    return (result.rowCount || 0) > 0;
  }

  // Trading history operations
  async getTradingHistory(portfolioId: string): Promise<TradingHistory[]> {
    return await db
      .select()
      .from(tradingHistory)
      .where(eq(tradingHistory.portfolioId, portfolioId))
      .orderBy(desc(tradingHistory.timestamp));
  }

  async addTrade(trade: InsertTradingHistory): Promise<TradingHistory> {
    const [newTrade] = await db.insert(tradingHistory).values(trade).returning();
    return newTrade;
  }

  // AI Agent operations
  async getAllAiAgents(): Promise<AiAgent[]> {
    return await db.select().from(aiAgents);
  }

  async getAiAgent(id: string): Promise<AiAgent | undefined> {
    const [agent] = await db.select().from(aiAgents).where(eq(aiAgents.id, id));
    return agent;
  }

  async createAiAgent(insertAgent: InsertAiAgent): Promise<AiAgent> {
    const [agent] = await db.insert(aiAgents).values(insertAgent).returning();
    return agent;
  }

  async updateAiAgent(id: string, updates: Partial<AiAgent>): Promise<AiAgent | undefined> {
    const [updated] = await db
      .update(aiAgents)
      .set({ ...updates, lastActivity: new Date() })
      .where(eq(aiAgents.id, id))
      .returning();
    return updated;
  }

  // Market Data operations
  async getAllMarketData(): Promise<MarketData[]> {
    return await db.select().from(marketData);
  }

  async getMarketDataBySymbol(symbol: string): Promise<MarketData | undefined> {
    const [data] = await db.select().from(marketData).where(eq(marketData.symbol, symbol));
    return data;
  }

  async createOrUpdateMarketData(insertData: InsertMarketData): Promise<MarketData> {
    const [result] = await db
      .insert(marketData)
      .values(insertData)
      .onConflictDoUpdate({
        target: marketData.symbol,
        set: {
          ...insertData,
          lastUpdated: new Date(),
        },
      })
      .returning();
    return result;
  }

  // Portfolio Metrics operations
  async getLatestPortfolioMetrics(): Promise<PortfolioMetrics | undefined> {
    const [latest] = await db
      .select()
      .from(portfolioMetrics)
      .orderBy(desc(portfolioMetrics.lastUpdated))
      .limit(1);
    return latest;
  }

  async createPortfolioMetrics(insertMetrics: InsertPortfolioMetrics): Promise<PortfolioMetrics> {
    const [metrics] = await db.insert(portfolioMetrics).values(insertMetrics).returning();
    return metrics;
  }

  async updatePortfolioMetrics(insertMetrics: InsertPortfolioMetrics): Promise<PortfolioMetrics> {
    const existing = await this.getLatestPortfolioMetrics();
    if (existing) {
      const [updated] = await db
        .update(portfolioMetrics)
        .set({ ...insertMetrics, lastUpdated: new Date() })
        .where(eq(portfolioMetrics.id, existing.id))
        .returning();
      return updated;
    } else {
      return await this.createPortfolioMetrics(insertMetrics);
    }
  }

  // System Metrics operations
  async getLatestSystemMetrics(): Promise<SystemMetrics | undefined> {
    const [latest] = await db
      .select()
      .from(systemMetrics)
      .orderBy(desc(systemMetrics.lastUpdated))
      .limit(1);
    return latest;
  }

  async createSystemMetrics(insertMetrics: InsertSystemMetrics): Promise<SystemMetrics> {
    const [metrics] = await db.insert(systemMetrics).values(insertMetrics).returning();
    return metrics;
  }

  async updateSystemMetrics(insertMetrics: InsertSystemMetrics): Promise<SystemMetrics> {
    const existing = await this.getLatestSystemMetrics();
    if (existing) {
      const [updated] = await db
        .update(systemMetrics)
        .set({ ...insertMetrics, lastUpdated: new Date() })
        .where(eq(systemMetrics.id, existing.id))
        .returning();
      return updated;
    } else {
      return await this.createSystemMetrics(insertMetrics);
    }
  }
}

export const storage = new DatabaseStorage();
