import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import paymentRouter from "./routes/payment";
import certificateRouter from "./routes/certificate";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));

app.use(express.json());

// Routes
app.use("/api/payment", paymentRouter);
app.use("/api/certificate", certificateRouter);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`[AgriSkill Backend] Server is running on port ${port}`);
  });
}

export default app;
