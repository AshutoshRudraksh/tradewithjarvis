// Vercel serverless function entry point
import express from "express";
import { registerRoutes } from "../server/routes.js";

const app = express();

// Trust proxy for Vercel
app.set('trust proxy', 1);

// Enable CORS for cross-origin requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Register all routes
const server = await registerRoutes(app);

// Export for Vercel
export default app;