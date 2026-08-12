import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import milkRouter from "./routes/milk";
import ordersRouter from "./routes/orders";
import deliveryRouter from "./routes/delivery";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(express.json());

// Routes
app.use("/api/milk", milkRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/delivery", deliveryRouter);

// General platform stats overview
app.get("/api/stats", (req, res) => {
  res.status(200).json({
    success: true,
    platform: "HealthyMilk Fresh Milk Distribution",
    metrics: {
      activeFarmers: 24,
      registeredConsumers: 1450,
      activeDeliveryAgents: 38,
      dailyLitersDispatched: 3850,
      onTimeDeliveryRate: "99.4%",
    }
  });
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", app: "HealthyMilk Express API" });
});

if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`[HealthyMilk Backend] Express API Server is running on port ${port}`);
  });
}

export default app;
