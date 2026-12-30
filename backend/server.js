
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import orderRoutes from "./routes/orderRoutes.js";
import agentRoutes from "./routes/agentRoutes.js";
import callRoutes from "./routes/callRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import tokenRoutes from "./routes/tokenRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://aria-ai-voice-agent-sigma.vercel.app"
  ],
}));

app.use(express.json());
app.use("/api/orders", orderRoutes);
app.use("/api/agent", agentRoutes);
app.use("/api/calls", callRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/livekit", tokenRoutes);


// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Aria AI Voice Agent API is running!",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Aria backend running on port ${PORT}`);
  });
};

startServer();
