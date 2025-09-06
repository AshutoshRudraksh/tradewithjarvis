import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const aiAgents = pgTable("ai_agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // "Active", "Learning", "Executing", "Streaming", "Dormant"
  status: text("status").notNull(), // "online", "offline", "learning", "executing"
  performance: decimal("performance", { precision: 5, scale: 2 }).default("0"),
  lastActivity: timestamp("last_activity").defaultNow(),
  isActive: boolean("is_active").default(true),
  orders: integer("orders").default(0),
});

export const marketData = pgTable("market_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  symbol: text("symbol").notNull(),
  name: text("name").notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  change: decimal("change", { precision: 8, scale: 4 }).notNull(),
  changePercent: decimal("change_percent", { precision: 8, scale: 4 }).notNull(),
  volume: decimal("volume", { precision: 15, scale: 2 }).default("0"),
  marketCap: decimal("market_cap", { precision: 15, scale: 2 }).default("0"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const portfolioMetrics = pgTable("portfolio_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }).notNull(),
  dayChange: decimal("day_change", { precision: 8, scale: 4 }).notNull(),
  dayChangePercent: decimal("day_change_percent", { precision: 8, scale: 4 }).notNull(),
  activeTrades: integer("active_trades").default(0),
  successRate: decimal("success_rate", { precision: 5, scale: 2 }).default("0"),
  winRate: decimal("win_rate", { precision: 5, scale: 2 }).default("0"),
  riskScore: decimal("risk_score", { precision: 3, scale: 1 }).default("0"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const systemMetrics = pgTable("system_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cpuUsage: decimal("cpu_usage", { precision: 5, scale: 2 }).default("0"),
  memoryUsage: decimal("memory_usage", { precision: 5, scale: 2 }).default("0"),
  networkIO: decimal("network_io", { precision: 5, scale: 2 }).default("0"),
  websocketConnections: integer("websocket_connections").default(0),
  updatesPerMinute: integer("updates_per_minute").default(0),
  cacheHitRate: decimal("cache_hit_rate", { precision: 5, scale: 2 }).default("0"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertAiAgentSchema = createInsertSchema(aiAgents).omit({
  id: true,
  lastActivity: true,
});

export const insertMarketDataSchema = createInsertSchema(marketData).omit({
  id: true,
  lastUpdated: true,
});

export const insertPortfolioMetricsSchema = createInsertSchema(portfolioMetrics).omit({
  id: true,
  lastUpdated: true,
});

export const insertSystemMetricsSchema = createInsertSchema(systemMetrics).omit({
  id: true,
  lastUpdated: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type AiAgent = typeof aiAgents.$inferSelect;
export type InsertAiAgent = z.infer<typeof insertAiAgentSchema>;
export type MarketData = typeof marketData.$inferSelect;
export type InsertMarketData = z.infer<typeof insertMarketDataSchema>;
export type PortfolioMetrics = typeof portfolioMetrics.$inferSelect;
export type InsertPortfolioMetrics = z.infer<typeof insertPortfolioMetricsSchema>;
export type SystemMetrics = typeof systemMetrics.$inferSelect;
export type InsertSystemMetrics = z.infer<typeof insertSystemMetricsSchema>;
