import "reflect-metadata";
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { AppDataSource } from "./config/data-source";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import authRoutes from "./routes/auth.routes";
import buildingRoutes from "./routes/building.routes";
import enterpriseRoutes from "./routes/enterprise.routes";
import meterRoutes from "./routes/meter.routes";
import energyRoutes from "./routes/energy.routes";
import quotaRoutes from "./routes/quota.routes";
import tariffRoutes from "./routes/tariff.routes";
import anomalyRoutes from "./routes/anomaly.routes";
import forecastRoutes from "./routes/forecast.routes";
import carbonRoutes from "./routes/carbon.routes";
import suggestionRoutes from "./routes/suggestion.routes";
import deviceRoutes from "./routes/device.routes";
import demandResponseRoutes from "./routes/demandResponse.routes";
import billRoutes from "./routes/bill.routes";
import reportRoutes from "./routes/report.routes";
import rankingRoutes from "./routes/ranking.routes";
import alertRoutes from "./routes/alert.routes";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "智慧能源园区用能与碳账服务运行中" });
});

app.use("/api/auth", authRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api/enterprises", enterpriseRoutes);
app.use("/api/meters", meterRoutes);
app.use("/api/energy", energyRoutes);
app.use("/api/quotas", quotaRoutes);
app.use("/api/tariffs", tariffRoutes);
app.use("/api/anomalies", anomalyRoutes);
app.use("/api/forecasts", forecastRoutes);
app.use("/api/carbon", carbonRoutes);
app.use("/api/suggestions", suggestionRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/demand-response", demandResponseRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/rankings", rankingRoutes);
app.use("/api/alerts", alertRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

AppDataSource.initialize()
  .then(() => {
    console.log("数据库连接成功");
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("数据库连接失败:", error);
    process.exit(1);
  });
