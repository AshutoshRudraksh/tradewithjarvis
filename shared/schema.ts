import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean, integer, index, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table compatible with Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User portfolios - each user has one portfolio
export const userPortfolios = pgTable("user_portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  balance: decimal("balance", { precision: 15, scale: 2 }).default("100000.00"), // Starting balance
  totalValue: decimal("total_value", { precision: 15, scale: 2 }).default("100000.00"),
  totalGainLoss: decimal("total_gain_loss", { precision: 15, scale: 2 }).default("0.00"),
  totalGainLossPercent: decimal("total_gain_loss_percent", { precision: 8, scale: 4 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Portfolio holdings - individual positions for each user
export const portfolioHoldings = pgTable("portfolio_holdings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioId: varchar("portfolio_id").notNull().references(() => userPortfolios.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  companyName: text("company_name").notNull(),
  shares: decimal("shares", { precision: 15, scale: 8 }).notNull(),
  averageCost: decimal("average_cost", { precision: 15, scale: 4 }).notNull(),
  currentPrice: decimal("current_price", { precision: 15, scale: 4 }).notNull(),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }).notNull(),
  gainLoss: decimal("gain_loss", { precision: 15, scale: 2 }).notNull(),
  gainLossPercent: decimal("gain_loss_percent", { precision: 8, scale: 4 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Trading history - all buy/sell transactions
export const tradingHistory = pgTable("trading_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioId: varchar("portfolio_id").notNull().references(() => userPortfolios.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  companyName: text("company_name").notNull(),
  type: text("type").notNull(), // "buy" or "sell"
  shares: decimal("shares", { precision: 15, scale: 8 }).notNull(),
  price: decimal("price", { precision: 15, scale: 4 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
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
  symbol: text("symbol").notNull().unique(),
  name: text("name").notNull(),
  price: decimal("price", { precision: 15, scale: 4 }).notNull(),
  change: decimal("change", { precision: 12, scale: 4 }).notNull(),
  changePercent: decimal("change_percent", { precision: 8, scale: 4 }).notNull(),
  volume: decimal("volume", { precision: 20, scale: 2 }).default("0"),
  marketCap: decimal("market_cap", { precision: 20, scale: 2 }).default("0"),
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

// Define relations between tables
export const usersRelations = relations(users, ({ one }) => ({
  portfolio: one(userPortfolios, {
    fields: [users.id],
    references: [userPortfolios.userId],
  }),
}));

export const userPortfoliosRelations = relations(userPortfolios, ({ one, many }) => ({
  user: one(users, {
    fields: [userPortfolios.userId],
    references: [users.id],
  }),
  holdings: many(portfolioHoldings),
  trades: many(tradingHistory),
}));

export const portfolioHoldingsRelations = relations(portfolioHoldings, ({ one }) => ({
  portfolio: one(userPortfolios, {
    fields: [portfolioHoldings.portfolioId],
    references: [userPortfolios.id],
  }),
}));

export const tradingHistoryRelations = relations(tradingHistory, ({ one }) => ({
  portfolio: one(userPortfolios, {
    fields: [tradingHistory.portfolioId],
    references: [userPortfolios.id],
  }),
}));

// Insert schemas for all tables
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserPortfolioSchema = createInsertSchema(userPortfolios).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPortfolioHoldingSchema = createInsertSchema(portfolioHoldings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTradingHistorySchema = createInsertSchema(tradingHistory).omit({
  id: true,
  timestamp: true,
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

// Type definitions
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert; // For Replit Auth upsert operations
export type InsertUser = z.infer<typeof insertUserSchema>;

export type UserPortfolio = typeof userPortfolios.$inferSelect;
export type InsertUserPortfolio = z.infer<typeof insertUserPortfolioSchema>;

export type PortfolioHolding = typeof portfolioHoldings.$inferSelect;
export type InsertPortfolioHolding = z.infer<typeof insertPortfolioHoldingSchema>;

export type TradingHistory = typeof tradingHistory.$inferSelect;
export type InsertTradingHistory = z.infer<typeof insertTradingHistorySchema>;

export type AiAgent = typeof aiAgents.$inferSelect;
export type InsertAiAgent = z.infer<typeof insertAiAgentSchema>;
export type MarketData = typeof marketData.$inferSelect;
export type InsertMarketData = z.infer<typeof insertMarketDataSchema>;
export type PortfolioMetrics = typeof portfolioMetrics.$inferSelect;
export type InsertPortfolioMetrics = z.infer<typeof insertPortfolioMetricsSchema>;
export type SystemMetrics = typeof systemMetrics.$inferSelect;
export type InsertSystemMetrics = z.infer<typeof insertSystemMetricsSchema>;
