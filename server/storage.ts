import { 
  type User, 
  type InsertUser, 
  type AiAgent, 
  type InsertAiAgent,
  type MarketData,
  type InsertMarketData,
  type PortfolioMetrics,
  type InsertPortfolioMetrics,
  type SystemMetrics,
  type InsertSystemMetrics
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private aiAgents: Map<string, AiAgent>;
  private marketDataMap: Map<string, MarketData>;
  private portfolioMetrics: PortfolioMetrics | undefined;
  private systemMetrics: SystemMetrics | undefined;

  constructor() {
    this.users = new Map();
    this.aiAgents = new Map();
    this.marketDataMap = new Map();
    this.portfolioMetrics = undefined;
    this.systemMetrics = undefined;
    
    // Initialize with default data
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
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

    // Initialize portfolio metrics
    await this.updatePortfolioMetrics({
      totalValue: "2400000.00",
      dayChange: "18.7",
      dayChangePercent: "18.7",
      activeTrades: 847,
      successRate: "98.2",
      winRate: "82.0",
      riskScore: "3.2"
    });

    // Initialize system metrics
    await this.updateSystemMetrics({
      cpuUsage: "34.0",
      memoryUsage: "52.0",
      networkIO: "78.0",
      websocketConnections: 1247,
      updatesPerMinute: 10200,
      cacheHitRate: "99.8"
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllAiAgents(): Promise<AiAgent[]> {
    return Array.from(this.aiAgents.values());
  }

  async getAiAgent(id: string): Promise<AiAgent | undefined> {
    return this.aiAgents.get(id);
  }

  async createAiAgent(insertAgent: InsertAiAgent): Promise<AiAgent> {
    const id = randomUUID();
    const agent: AiAgent = { 
      ...insertAgent, 
      id, 
      lastActivity: new Date().toISOString() 
    };
    this.aiAgents.set(id, agent);
    return agent;
  }

  async updateAiAgent(id: string, updates: Partial<AiAgent>): Promise<AiAgent | undefined> {
    const agent = this.aiAgents.get(id);
    if (!agent) return undefined;
    
    const updatedAgent = { 
      ...agent, 
      ...updates, 
      lastActivity: new Date().toISOString() 
    };
    this.aiAgents.set(id, updatedAgent);
    return updatedAgent;
  }

  async getAllMarketData(): Promise<MarketData[]> {
    return Array.from(this.marketDataMap.values());
  }

  async getMarketDataBySymbol(symbol: string): Promise<MarketData | undefined> {
    return this.marketDataMap.get(symbol);
  }

  async createOrUpdateMarketData(insertData: InsertMarketData): Promise<MarketData> {
    const existing = this.marketDataMap.get(insertData.symbol);
    const id = existing?.id || randomUUID();
    
    const data: MarketData = {
      ...insertData,
      id,
      lastUpdated: new Date().toISOString()
    };
    
    this.marketDataMap.set(insertData.symbol, data);
    return data;
  }

  async getLatestPortfolioMetrics(): Promise<PortfolioMetrics | undefined> {
    return this.portfolioMetrics;
  }

  async createPortfolioMetrics(insertMetrics: InsertPortfolioMetrics): Promise<PortfolioMetrics> {
    const id = randomUUID();
    const metrics: PortfolioMetrics = {
      ...insertMetrics,
      id,
      lastUpdated: new Date().toISOString()
    };
    this.portfolioMetrics = metrics;
    return metrics;
  }

  async updatePortfolioMetrics(insertMetrics: InsertPortfolioMetrics): Promise<PortfolioMetrics> {
    const id = this.portfolioMetrics?.id || randomUUID();
    const metrics: PortfolioMetrics = {
      ...insertMetrics,
      id,
      lastUpdated: new Date().toISOString()
    };
    this.portfolioMetrics = metrics;
    return metrics;
  }

  async getLatestSystemMetrics(): Promise<SystemMetrics | undefined> {
    return this.systemMetrics;
  }

  async createSystemMetrics(insertMetrics: InsertSystemMetrics): Promise<SystemMetrics> {
    const id = randomUUID();
    const metrics: SystemMetrics = {
      ...insertMetrics,
      id,
      lastUpdated: new Date().toISOString()
    };
    this.systemMetrics = metrics;
    return metrics;
  }

  async updateSystemMetrics(insertMetrics: InsertSystemMetrics): Promise<SystemMetrics> {
    const id = this.systemMetrics?.id || randomUUID();
    const metrics: SystemMetrics = {
      ...insertMetrics,
      id,
      lastUpdated: new Date().toISOString()
    };
    this.systemMetrics = metrics;
    return metrics;
  }
}

export const storage = new MemStorage();
