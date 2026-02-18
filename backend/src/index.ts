import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { sequelize } from "./lib/sequelize";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/users.routes";
import houseRoutes from "./routes/houses.routes";
import { errorHandler, notFound } from "./middleware/errors";

// Ensure models are imported and relations initialized
import "./models/User";
import "./models/House";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT || 3100);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/houses", houseRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("✅ DB connected & models synced");
    app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

start();
