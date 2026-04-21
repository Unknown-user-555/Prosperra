import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import dashboardRoutes from "./routes/dashboard";
import transactionRoutes from "./routes/transactions";
import roundupRoutes from "./routes/roundups";
import portfolioRoutes from "./routes/portfolio";
import seedRoutes from "./routes/seed";
import marketRoutes from "./routes/market";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────

// Parse JSON request bodies
app.use(express.json());

// Enable CORS for the frontend dev server
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

// ─── Database readiness gate ─────────────────────────────────────────────────

let dbConnected = false;

// Return a proper JSON error when MongoDB is unavailable
app.use("/api", (req, res, next) => {
  // Allow health check and market data even without DB
  if (req.path === "/health" || req.path.startsWith("/market")) return next();
  if (!dbConnected) {
    res.status(503).json({
      success: false,
      message:
        "Database is currently unavailable. Please try again in a moment.",
    });
    return;
  }
  next();
});

// ─── API Routes ──────────────────────────────────────────────────────────────

app.use("/api/auth", authRoutes);
app.use("/api/me/dashboard", dashboardRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/roundups", roundupRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/seed", seedRoutes);
app.use("/api/market", marketRoutes);

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Prosperra API is running",
    dbConnected,
    timestamp: new Date().toISOString(),
  });
});

// ─── Database Connection & Server Start ──────────────────────────────────────

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not defined in .env file");
  console.error(
    "   Please add your MongoDB Atlas connection string to server/.env"
  );
  process.exit(1);
}

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI!);
    dbConnected = true;
    console.log("✅ Connected to MongoDB Atlas");
  } catch (error: any) {
    dbConnected = false;
    console.error("❌ MongoDB connection failed:", error.message);
    console.error("   Retrying in 10 seconds...");
    setTimeout(connectDB, 10000);
  }
}

// Start the HTTP server immediately (so the proxy never gets an empty response)
app.listen(PORT, () => {
  console.log(`🚀 Prosperra API server running on port ${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});

// Connect to MongoDB in the background
connectDB();

export default app;
