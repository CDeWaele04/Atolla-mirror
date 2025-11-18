// server.js
import express from "express";
import pool from "./db.js";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import startRolloverJob from "./jobs/rollover.js";

// Route imports
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import taskRoutes from "./routes/tasks.js";

dotenv.config();

const app = express();

// Basic security + parsing
app.use(helmet());
app.use(express.json());
app.use(cookieParser());

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use(limiter);

// CORS (allow React dev origin)
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  credentials: true
}));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tasks", taskRoutes);

startRolloverJob();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));