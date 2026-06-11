import { AppDataSource } from "../config/data-source";
import { EnergyData } from "../entities/EnergyData.entity";
import { Meter } from "../entities/Meter.entity";
import { AppError } from "../middleware/errorHandler";

const energyDataRepository = AppDataSource.getRepository(EnergyData);
const meterRepository = AppDataSource.getRepository(Meter);

export interface RealtimeQueryParams {
  buildingId?: string;
  enterpriseId?: string;
  meterId?: string;
  energyType?: string;
}

export interface StatisticsQueryParams {
  startTime: string;
  endTime: string;
  energyType?: string;
  dimension: "building" | "enterprise" | "zone";
  granularity?: "hour" | "day" | "month";
}

export interface TrendQueryParams {
  startTime: string;
  endTime: string;
  energyType?: string;
  granularity: "hour" | "day" | "month";
  buildingId?: string;
  enterpriseId?: string;
  meterId?: string;
}

export interface RankingQueryParams {
  startTime?: string;
  endTime?: string;
  energyType?: string;
  dimension: "building" | "enterprise" | "meter";
  order?: "desc" | "asc";
  limit?: string;
}

export interface SummaryQueryParams {
  startTime?: string;
  endTime?: string;
  energyType?: string;
  buildingId?: string;
  enterpriseId?: string;
}

export interface EnergyDataInput {
  meterCode: string;
  timestamp: Date;
  consumption?: number;
  power?: number;
  voltage?: number;
  current?: number;
  powerFactor?: number;
  cumulative?: number;
  granularity?: string;
}

export const getRealtimeData = async (params: RealtimeQueryParams) => {
  const queryBuilder = energyDataRepository.createQueryBuilder("energyData");

  queryBuilder.where(
    (qb) => {
      const subQuery = qb
        .subQuery()
        .select("MAX(ed.timestamp)", "maxTime")
        .addSelect("ed.meterId", "meterId")
        .from(EnergyData, "ed")
        .groupBy("ed.meterId")
        .getQuery();
      return `energyData.timestamp = (SELECT maxTime FROM ${subQuery} WHERE meterId = energyData.meterId)`;
    }
  );

  if (params.buildingId) {
    queryBuilder.andWhere("energyData.buildingId = :buildingId", { buildingId: parseInt(params.buildingId) });
  }

  if (params.enterpriseId) {
    queryBuilder.andWhere("energyData.enterpriseId = :enterpriseId", { enterpriseId: parseInt(params.enterpriseId) });
  }

  if (params.meterId) {
    queryBuilder.andWhere("energyData.meterId = :meterId", { meterId: parseInt(params.meterId) });
  }

  if (params.energyType) {
    queryBuilder.andWhere("energyData.energyType = :energyType", { energyType: params.energyType });
  }

  const data = await queryBuilder.getMany();

  const totalPower = data.reduce((sum, item) => sum + (item.power || 0), 0);
  const totalConsumption = data.reduce((sum, item) => sum + (item.consumption || 0), 0);

  return {
    list: data,
    totalPower,
    totalConsumption,
    count: data.length,
  };
};

export const getStatistics = async (params: StatisticsQueryParams) => {
  const { startTime, endTime, energyType, dimension, granularity = "day" } = params;

  const queryBuilder = energyDataRepository.createQueryBuilder("energyData");

  queryBuilder
    .select("SUM(energyData.consumption)", "totalConsumption")
    .addSelect("AVG(energyData.power)", "avgPower")
    .addSelect("MAX(energyData.power)", "maxPower")
    .where("energyData.timestamp >= :startTime", { startTime })
    .andWhere("energyData.timestamp <= :endTime", { endTime })
    .andWhere("energyData.granularity = :granularity", { granularity });

  if (energyType) {
    queryBuilder.andWhere("energyData.energyType = :energyType", { energyType });
  }

  let groupField = "";
  switch (dimension) {
    case "building":
      groupField = "energyData.buildingId";
      queryBuilder.addSelect("energyData.buildingId", "buildingId");
      break;
    case "enterprise":
      groupField = "energyData.enterpriseId";
      queryBuilder.addSelect("energyData.enterpriseId", "enterpriseId");
      break;
    case "zone":
      groupField = "energyData.buildingId";
      queryBuilder.addSelect("energyData.buildingId", "zoneId");
      break;
  }

  if (groupField) {
    queryBuilder.groupBy(groupField);
  }

  const result = await queryBuilder.getRawMany();

  return {
    dimension,
    startTime,
    endTime,
    data: result,
  };
};

export const getTrendData = async (params: TrendQueryParams) => {
  const { startTime, endTime, energyType, granularity, buildingId, enterpriseId, meterId } = params;

  const queryBuilder = energyDataRepository.createQueryBuilder("energyData");

  queryBuilder
    .select("energyData.timestamp", "timestamp")
    .addSelect("SUM(energyData.consumption)", "consumption")
    .addSelect("AVG(energyData.power)", "power")
    .where("energyData.timestamp >= :startTime", { startTime })
    .andWhere("energyData.timestamp <= :endTime", { endTime })
    .andWhere("energyData.granularity = :granularity", { granularity });

  if (energyType) {
    queryBuilder.andWhere("energyData.energyType = :energyType", { energyType });
  }

  if (buildingId) {
    queryBuilder.andWhere("energyData.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("energyData.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (meterId) {
    queryBuilder.andWhere("energyData.meterId = :meterId", { meterId: parseInt(meterId) });
  }

  queryBuilder.groupBy("energyData.timestamp").orderBy("energyData.timestamp", "ASC");

  const data = await queryBuilder.getRawMany();

  return {
    granularity,
    startTime,
    endTime,
    data,
  };
};

export const getRanking = async (params: RankingQueryParams) => {
  const { startTime, endTime, energyType, dimension, order = "desc", limit = "10" } = params;

  const queryBuilder = energyDataRepository.createQueryBuilder("energyData");

  queryBuilder
    .select("SUM(energyData.consumption)", "totalConsumption")
    .where("1=1");

  if (startTime) {
    queryBuilder.andWhere("energyData.timestamp >= :startTime", { startTime });
  }

  if (endTime) {
    queryBuilder.andWhere("energyData.timestamp <= :endTime", { endTime });
  }

  if (energyType) {
    queryBuilder.andWhere("energyData.energyType = :energyType", { energyType });
  }

  switch (dimension) {
    case "building":
      queryBuilder.addSelect("energyData.buildingId", "buildingId");
      queryBuilder.groupBy("energyData.buildingId");
      break;
    case "enterprise":
      queryBuilder.addSelect("energyData.enterpriseId", "enterpriseId");
      queryBuilder.groupBy("energyData.enterpriseId");
      break;
    case "meter":
      queryBuilder.addSelect("energyData.meterId", "meterId");
      queryBuilder.groupBy("energyData.meterId");
      break;
  }

  queryBuilder.orderBy("totalConsumption", order as any).limit(parseInt(limit));

  const data = await queryBuilder.getRawMany();

  return {
    dimension,
    order,
    data,
  };
};

export const reportEnergyData = async (input: EnergyDataInput) => {
  const meter = await meterRepository.findOne({ where: { meterCode: input.meterCode } });
  if (!meter) {
    throw new AppError("表计不存在", 404);
  }

  const energyData = energyDataRepository.create({
    meterId: meter.id,
    energyType: meter.energyType,
    buildingId: meter.buildingId,
    enterpriseId: meter.enterpriseId,
    timestamp: input.timestamp,
    consumption: input.consumption || 0,
    power: input.power || 0,
    voltage: input.voltage,
    current: input.current,
    powerFactor: input.powerFactor,
    cumulative: input.cumulative,
    granularity: (input.granularity as any) || "hour",
  });

  const saved = await energyDataRepository.save(energyData);

  meter.currentReading = input.cumulative || meter.currentReading;
  meter.lastReadTime = input.timestamp;
  await meterRepository.save(meter);

  return saved;
};

export const getSummary = async (params: SummaryQueryParams) => {
  const { startTime, endTime, energyType, buildingId, enterpriseId } = params;

  const now = new Date();
  const defaultStartTime = new Date(now.getFullYear(), now.getMonth(), 1);
  const actualStartTime = startTime ? new Date(startTime) : defaultStartTime;
  const actualEndTime = endTime ? new Date(endTime) : now;

  const queryBuilder = energyDataRepository.createQueryBuilder("energyData");

  queryBuilder
    .select("SUM(energyData.consumption)", "totalConsumption")
    .addSelect("AVG(energyData.power)", "avgPower")
    .addSelect("MAX(energyData.power)", "maxPower")
    .where("energyData.timestamp >= :startTime", { startTime: actualStartTime })
    .andWhere("energyData.timestamp <= :endTime", { endTime: actualEndTime });

  if (energyType) {
    queryBuilder.andWhere("energyData.energyType = :energyType", { energyType });
  }

  if (buildingId) {
    queryBuilder.andWhere("energyData.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("energyData.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  const result = await queryBuilder.getRawOne();

  const meterCountQuery = meterRepository.createQueryBuilder("meter");

  if (buildingId) {
    meterCountQuery.andWhere("meter.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (enterpriseId) {
    meterCountQuery.andWhere("meter.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (energyType) {
    meterCountQuery.andWhere("meter.energyType = :energyType", { energyType });
  }

  const meterCount = await meterCountQuery.getCount();

  return {
    totalConsumption: result?.totalConsumption || 0,
    avgPower: result?.avgPower || 0,
    maxPower: result?.maxPower || 0,
    meterCount,
    startTime: actualStartTime,
    endTime: actualEndTime,
  };
};
