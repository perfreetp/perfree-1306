import { AppDataSource } from "../config/data-source";
import { LoadForecast, ForecastHorizon, ForecastMethod } from "../entities/LoadForecast.entity";
import { EnergyData } from "../entities/EnergyData.entity";
import { AppError } from "../middleware/errorHandler";

const forecastRepository = AppDataSource.getRepository(LoadForecast);
const energyDataRepository = AppDataSource.getRepository(EnergyData);

export interface ForecastQueryParams {
  enterpriseId?: string;
  buildingId?: string;
  meterId?: string;
  horizon?: string;
  method?: string;
  startDate?: string;
  endDate?: string;
  page?: string;
  pageSize?: string;
}

export interface CreateForecastInput {
  buildingId?: number;
  enterpriseId?: number;
  meterId?: number;
  forecastDate: Date;
  forecastTime: string;
  horizon?: ForecastHorizon;
  method?: ForecastMethod;
  predictedValue: number;
  lowerBound?: number;
  upperBound?: number;
  actualValue?: number;
  accuracy?: number;
  unit?: string;
}

export interface GenerateForecastParams {
  enterpriseId?: string;
  buildingId?: string;
  meterId?: string;
  horizon: ForecastHorizon;
  method?: ForecastMethod;
  startDate?: string;
  historicalDays?: number;
}

export interface AccuracyQueryParams {
  enterpriseId?: string;
  buildingId?: string;
  meterId?: string;
  horizon?: string;
  startDate?: string;
  endDate?: string;
}

export interface CompareQueryParams {
  enterpriseId?: string;
  buildingId?: string;
  meterId?: string;
  horizon?: string;
  startDate: string;
  endDate: string;
}

const getPaginationParams = (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || parseInt(process.env.PAGE_SIZE || "20");
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
};

const getHorizonHours = (horizon: ForecastHorizon): number => {
  switch (horizon) {
    case "1h": return 1;
    case "24h": return 24;
    case "7d": return 168;
    case "30d": return 720;
    default: return 24;
  }
};

const calculateAccuracy = (predicted: number, actual: number): number => {
  if (actual === 0) return predicted === 0 ? 100 : 0;
  const error = Math.abs(predicted - actual) / actual;
  return Math.max(0, (1 - error) * 100);
};

const movingAverageForecast = (data: number[], horizon: number): number[] => {
  const forecasts: number[] = [];
  const windowSize = Math.min(data.length, 24);

  for (let i = 0; i < horizon; i++) {
    const startIdx = Math.max(0, data.length - windowSize + i);
    const window = data.slice(startIdx, data.length + i);
    const avg = window.reduce((a, b) => a + b, 0) / window.length;
    forecasts.push(avg);
  }

  return forecasts;
};

const linearRegressionForecast = (data: number[], horizon: number): number[] => {
  const n = data.length;
  if (n < 2) return data.slice(0, horizon);

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += data[i];
    sumXY += i * data[i];
    sumX2 += i * i;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const forecasts: number[] = [];
  for (let i = 0; i < horizon; i++) {
    forecasts.push(intercept + slope * (n + i));
  }

  return forecasts;
};

const timeSeriesForecast = (data: number[], horizon: number): number[] => {
  const period = 24;
  const n = data.length;

  if (n < period) {
    return movingAverageForecast(data, horizon);
  }

  const seasonalIndices: number[] = [];
  for (let i = 0; i < period; i++) {
    let sum = 0;
    let count = 0;
    for (let j = i; j < n; j += period) {
      sum += data[j];
      count++;
    }
    seasonalIndices.push(sum / count);
  }

  const totalAvg = data.reduce((a, b) => a + b, 0) / n;
  const normalizedSeasonal = seasonalIndices.map(v => v / totalAvg);

  const trend = linearRegressionForecast(data, horizon);

  return trend.map((value, i) => {
    const seasonIdx = (n + i) % period;
    return Math.max(0, value * normalizedSeasonal[seasonIdx]);
  });
};

export const getForecastList = async (params: ForecastQueryParams) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const queryBuilder = forecastRepository.createQueryBuilder("forecast");

  if (params.enterpriseId) {
    queryBuilder.andWhere("forecast.enterpriseId = :enterpriseId", { enterpriseId: parseInt(params.enterpriseId) });
  }

  if (params.buildingId) {
    queryBuilder.andWhere("forecast.buildingId = :buildingId", { buildingId: parseInt(params.buildingId) });
  }

  if (params.meterId) {
    queryBuilder.andWhere("forecast.meterId = :meterId", { meterId: parseInt(params.meterId) });
  }

  if (params.horizon) {
    queryBuilder.andWhere("forecast.horizon = :horizon", { horizon: params.horizon });
  }

  if (params.method) {
    queryBuilder.andWhere("forecast.method = :method", { method: params.method });
  }

  if (params.startDate) {
    queryBuilder.andWhere("forecast.forecastDate >= :startDate", { startDate: params.startDate });
  }

  if (params.endDate) {
    queryBuilder.andWhere("forecast.forecastDate <= :endDate", { endDate: params.endDate });
  }

  queryBuilder.orderBy("forecast.forecastDate", "DESC").addOrderBy("forecast.forecastTime", "DESC");

  const [list, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list, total, page, pageSize };
};

export const getForecastById = async (id: number) => {
  const forecast = await forecastRepository.findOne({ where: { id } });
  if (!forecast) {
    throw new AppError("预测记录不存在", 404);
  }
  return forecast;
};

export const createForecast = async (input: CreateForecastInput) => {
  const forecast = forecastRepository.create({
    buildingId: input.buildingId,
    enterpriseId: input.enterpriseId,
    meterId: input.meterId,
    forecastDate: input.forecastDate,
    forecastTime: input.forecastTime,
    horizon: input.horizon || "24h",
    method: input.method || "time_series",
    predictedValue: input.predictedValue,
    lowerBound: input.lowerBound,
    upperBound: input.upperBound,
    actualValue: input.actualValue,
    accuracy: input.accuracy,
    unit: input.unit || "kWh",
  });

  if (forecast.actualValue !== undefined && forecast.actualValue !== null && forecast.accuracy === undefined) {
    forecast.accuracy = parseFloat(calculateAccuracy(forecast.predictedValue, forecast.actualValue).toFixed(4));
  }

  return await forecastRepository.save(forecast);
};

export const generateForecast = async (params: GenerateForecastParams) => {
  const { enterpriseId, buildingId, meterId, horizon, method = "time_series", startDate, historicalDays = 30 } = params;

  const horizonHours = getHorizonHours(horizon);
  const forecastStart = startDate ? new Date(startDate) : new Date();
  const historicalEnd = new Date(forecastStart.getTime() - 60 * 60 * 1000);
  const historicalStart = new Date(historicalEnd.getTime() - historicalDays * 24 * 60 * 60 * 1000);

  const energyQuery = energyDataRepository.createQueryBuilder("energyData");
  energyQuery.where("energyData.timestamp >= :startTime", { startTime: historicalStart });
  energyQuery.andWhere("energyData.timestamp <= :endTime", { endTime: historicalEnd });
  energyQuery.andWhere("energyData.granularity = :granularity", { granularity: "hour" });

  if (enterpriseId) {
    energyQuery.andWhere("energyData.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    energyQuery.andWhere("energyData.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (meterId) {
    energyQuery.andWhere("energyData.meterId = :meterId", { meterId: parseInt(meterId) });
  }

  energyQuery.orderBy("energyData.timestamp", "ASC");

  const energyDataList = await energyQuery.getMany();

  if (energyDataList.length === 0) {
    throw new AppError("没有足够的历史数据进行预测", 400);
  }

  const meterDataMap = new Map<number, typeof energyDataList>();
  for (const data of energyDataList) {
    const mid = data.meterId!;
    if (!meterDataMap.has(mid)) {
      meterDataMap.set(mid, []);
    }
    meterDataMap.get(mid)!.push(data);
  }

  const generatedForecasts: LoadForecast[] = [];

  for (const [mid, meterData] of meterDataMap) {
    const consumptions = meterData.map(d => d.consumption || 0);
    const avgConsumption = consumptions.reduce((a, b) => a + b, 0) / consumptions.length;
    const stdDev = Math.sqrt(consumptions.reduce((sum, val) => sum + Math.pow(val - avgConsumption, 2), 0) / consumptions.length);

    let predictions: number[];
    switch (method) {
      case "moving_average":
        predictions = movingAverageForecast(consumptions, horizonHours);
        break;
      case "linear_regression":
        predictions = linearRegressionForecast(consumptions, horizonHours);
        break;
      case "machine_learning":
      case "time_series":
      default:
        predictions = timeSeriesForecast(consumptions, horizonHours);
        break;
    }

    const sampleEnterpriseId = meterData[0].enterpriseId;
    const sampleBuildingId = meterData[0].buildingId;

    for (let i = 0; i < predictions.length; i++) {
      const forecastTime = new Date(forecastStart.getTime() + i * 60 * 60 * 1000);
      const predicted = Math.max(0, predictions[i]);
      const lowerBound = Math.max(0, predicted - 1.96 * stdDev);
      const upperBound = predicted + 1.96 * stdDev;

      const forecast = forecastRepository.create({
        buildingId: sampleBuildingId,
        enterpriseId: sampleEnterpriseId,
        meterId: mid,
        forecastDate: forecastTime,
        forecastTime: forecastTime.toTimeString().slice(0, 5),
        horizon,
        method,
        predictedValue: parseFloat(predicted.toFixed(4)),
        lowerBound: parseFloat(lowerBound.toFixed(4)),
        upperBound: parseFloat(upperBound.toFixed(4)),
        unit: "kWh",
      });

      const saved = await forecastRepository.save(forecast);
      generatedForecasts.push(saved);
    }
  }

  return {
    generated: generatedForecasts.length,
    horizon,
    method,
    forecasts: generatedForecasts,
  };
};

export const getForecastAccuracy = async (params: AccuracyQueryParams) => {
  const { enterpriseId, buildingId, meterId, horizon, startDate, endDate } = params;

  const queryBuilder = forecastRepository.createQueryBuilder("forecast");
  queryBuilder.where("forecast.actualValue IS NOT NULL");
  queryBuilder.andWhere("forecast.accuracy IS NOT NULL");

  if (enterpriseId) {
    queryBuilder.andWhere("forecast.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    queryBuilder.andWhere("forecast.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (meterId) {
    queryBuilder.andWhere("forecast.meterId = :meterId", { meterId: parseInt(meterId) });
  }

  if (horizon) {
    queryBuilder.andWhere("forecast.horizon = :horizon", { horizon });
  }

  if (startDate) {
    queryBuilder.andWhere("forecast.forecastDate >= :startDate", { startDate });
  }

  if (endDate) {
    queryBuilder.andWhere("forecast.forecastDate <= :endDate", { endDate });
  }

  const forecasts = await queryBuilder.getMany();

  if (forecasts.length === 0) {
    return {
      totalCount: 0,
      avgAccuracy: 0,
      minAccuracy: 0,
      maxAccuracy: 0,
      byHorizon: {},
      byMethod: {},
    };
  }

  const accuracies = forecasts.map(f => f.accuracy!);
  const avgAccuracy = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
  const minAccuracy = Math.min(...accuracies);
  const maxAccuracy = Math.max(...accuracies);

  const byHorizonMap = new Map<string, { sum: number; count: number }>();
  const byMethodMap = new Map<string, { sum: number; count: number }>();

  for (const f of forecasts) {
    if (!byHorizonMap.has(f.horizon)) {
      byHorizonMap.set(f.horizon, { sum: 0, count: 0 });
    }
    const h = byHorizonMap.get(f.horizon)!;
    h.sum += f.accuracy!;
    h.count++;

    if (!byMethodMap.has(f.method)) {
      byMethodMap.set(f.method, { sum: 0, count: 0 });
    }
    const m = byMethodMap.get(f.method)!;
    m.sum += f.accuracy!;
    m.count++;
  }

  const byHorizon: Record<string, number> = {};
  for (const [key, value] of byHorizonMap) {
    byHorizon[key] = parseFloat((value.sum / value.count).toFixed(4));
  }

  const byMethod: Record<string, number> = {};
  for (const [key, value] of byMethodMap) {
    byMethod[key] = parseFloat((value.sum / value.count).toFixed(4));
  }

  return {
    totalCount: forecasts.length,
    avgAccuracy: parseFloat(avgAccuracy.toFixed(4)),
    minAccuracy: parseFloat(minAccuracy.toFixed(4)),
    maxAccuracy: parseFloat(maxAccuracy.toFixed(4)),
    byHorizon,
    byMethod,
  };
};

export const getForecastCompare = async (params: CompareQueryParams) => {
  const { enterpriseId, buildingId, meterId, horizon = "24h", startDate, endDate } = params;

  const forecastQuery = forecastRepository.createQueryBuilder("forecast");
  forecastQuery.where("forecast.forecastDate >= :startDate", { startDate });
  forecastQuery.andWhere("forecast.forecastDate <= :endDate", { endDate });
  forecastQuery.andWhere("forecast.horizon = :horizon", { horizon });

  if (enterpriseId) {
    forecastQuery.andWhere("forecast.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    forecastQuery.andWhere("forecast.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (meterId) {
    forecastQuery.andWhere("forecast.meterId = :meterId", { meterId: parseInt(meterId) });
  }

  forecastQuery.orderBy("forecast.forecastDate", "ASC").addOrderBy("forecast.forecastTime", "ASC");

  const forecasts = await forecastQuery.getMany();

  const energyQuery = energyDataRepository.createQueryBuilder("energyData");
  energyQuery.where("energyData.timestamp >= :startDate", { startDate });
  energyQuery.andWhere("energyData.timestamp <= :endDate", { endDate });
  energyQuery.andWhere("energyData.granularity = :granularity", { granularity: "hour" });

  if (enterpriseId) {
    energyQuery.andWhere("energyData.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    energyQuery.andWhere("energyData.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (meterId) {
    energyQuery.andWhere("energyData.meterId = :meterId", { meterId: parseInt(meterId) });
  }

  energyQuery.orderBy("energyData.timestamp", "ASC");

  const energyDataList = await energyQuery.getMany();

  const comparisonData = forecasts.map(forecast => {
    const forecastDateTime = new Date(forecast.forecastDate);
    const [hours, minutes] = forecast.forecastTime.split(":").map(Number);
    forecastDateTime.setHours(hours, minutes, 0, 0);

    const actualData = energyDataList.find(ed => {
      const edTime = new Date(ed.timestamp).getTime();
      const fTime = forecastDateTime.getTime();
      return Math.abs(edTime - fTime) < 30 * 60 * 1000;
    });

    const actualValue = actualData?.consumption;
    const accuracy = actualValue !== undefined && actualValue !== null
      ? calculateAccuracy(forecast.predictedValue, actualValue)
      : forecast.accuracy;

    return {
      id: forecast.id,
      timestamp: forecastDateTime,
      predictedValue: forecast.predictedValue,
      lowerBound: forecast.lowerBound,
      upperBound: forecast.upperBound,
      actualValue: actualValue ?? null,
      accuracy: accuracy ? parseFloat(accuracy.toFixed(4)) : null,
    };
  });

  const withActual = comparisonData.filter(d => d.actualValue !== null);
  const avgAccuracy = withActual.length > 0
    ? withActual.reduce((sum, d) => sum + (d.accuracy || 0), 0) / withActual.length
    : 0;

  return {
    startDate,
    endDate,
    horizon,
    totalPoints: comparisonData.length,
    withActualCount: withActual.length,
    avgAccuracy: parseFloat(avgAccuracy.toFixed(4)),
    data: comparisonData,
  };
};
