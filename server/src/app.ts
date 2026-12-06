import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes";
import addressRoutes from "./routes/address.routes";
import repairRequestRoutes from "./routes/repair-request.routes";
import serviceCategoryRoutes from "./routes/service-category.routes";
import agentRoutes from "./routes/agent.routes";
import workerRoutes from "./routes/worker.routes";
import mediaRoutes from "./routes/media.routes";
const app: Express = express();

app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication
app.use("/api/auth", authRoutes);

// Customer addresses
app.use("/api/addresses", addressRoutes);

// Repair requests
app.use("/api/repair-requests", repairRequestRoutes);

// Service categories
app.use("/api/service-categories", serviceCategoryRoutes);
app.use("/api/agent", agentRoutes);
app.use("/api/worker", workerRoutes);
import reviewRoutes from "./routes/review.routes";
import paymentRoutes from "./routes/payment.routes";
// Temporary repair-route test
app.get("/api/test-repair", (_req, res) => {
  res.json({
    success: true,
    message: "Repair request routes are loaded",
  });
});

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "FixNow API is running",
  });
});
// Review routes
app.use("/api/reviews", reviewRoutes);
// Payment routes
app.use("/api/payments", paymentRoutes);
app.use("/api/media", mediaRoutes);
export default app;