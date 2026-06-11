import { AppDataSource } from "../config/data-source";
import { Meter } from "../entities/Meter.entity";
import { EnergyData } from "../entities/EnergyData.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const meterRepository = AppDataSource.getRepository(Meter);
const energyDataRepository = AppDataSource.getRepository(EnergyData);

export interface CreateMeterInput {
  meterCode: string;
  name: string;
  energyType?: string;
  locationType?: string;
  buildingId?: number;
  enterpriseId?: number;
  floor?: number;
  deviceId?: number;
  roomNumber?: string;
  multiplier?: number;
  initialReading?: number;
  status?: string;
  manufacturer?: string;
  model?: string;
  installDate?: Date;
  description?: string;
}

export interface UpdateMeterInput {
  name?: string;
  energyType?: string;
  locationType?: string;
  buildingId?: number;
  enterpriseId?: number;
  floor?: number;
  deviceId?: number;
  roomNumber?: string;
  multiplier?: number;
  status?: string;
  manufacturer?: string;
  model?: string;
  installDate?: Date;
  description?: string;
}

export interface MeterQueryParams {
  page?: string;
  pageSize?: string;
  energyType?: string;
  status?: string;
  buildingId?: string;
  enterpriseId?: string;
  keyword?: string;
}

export interface BindMeterInput {
  enterpriseId?: number;
  buildingId?: number;
  locationType?: string;
}

export interface BatchImportMeterItem {
  meterCode: string;
  name: string;
  energyType?: string;
  buildingId?: number;
  enterpriseId?: number;
  multiplier?: number;
  status?: string;
}

export const getMeters = async (params: MeterQueryParams) => {
  const { page, pageSize, skip } = getPaginationParams(params);

  const queryBuilder = meterRepository.createQueryBuilder("meter");

  if (params.energyType) {
    queryBuilder.andWhere("meter.energyType = :energyType", { energyType: params.energyType });
  }

  if (params.status) {
    queryBuilder.andWhere("meter.status = :status", { status: params.status });
  }

  if (params.buildingId) {
    queryBuilder.andWhere("meter.buildingId = :buildingId", { buildingId: parseInt(params.buildingId) });
  }

  if (params.enterpriseId) {
    queryBuilder.andWhere("meter.enterpriseId = :enterpriseId", { enterpriseId: parseInt(params.enterpriseId) });
  }

  if (params.keyword) {
    queryBuilder.andWhere("meter.name LIKE :keyword OR meter.meterCode LIKE :keyword", {
      keyword: `%${params.keyword}%`,
    });
  }

  queryBuilder.orderBy("meter.createdAt", "DESC").skip(skip).take(pageSize);

  const [meters, total] = await queryBuilder.getManyAndCount();

  return { list: meters, total, page, pageSize };
};

export const getMeterById = async (id: number) => {
  const meter = await meterRepository.findOne({ where: { id } });
  if (!meter) {
    throw new AppError("表计不存在", 404);
  }
  return meter;
};

export const createMeter = async (input: CreateMeterInput) => {
  const existingMeter = await meterRepository.findOne({ where: { meterCode: input.meterCode } });
  if (existingMeter) {
    throw new AppError("表计编号已存在", 400);
  }

  const meter = meterRepository.create({
    ...input,
    currentReading: input.initialReading || 0,
  } as any);

  return await meterRepository.save(meter);
};

export const updateMeter = async (id: number, input: UpdateMeterInput) => {
  const meter = await getMeterById(id);
  meterRepository.merge(meter, input as any);
  return await meterRepository.save(meter);
};

export const deleteMeter = async (id: number) => {
  const meter = await getMeterById(id);
  await meterRepository.remove(meter);
  return { success: true };
};

export const getMeterData = async (meterId: number, params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);

  const queryBuilder = energyDataRepository.createQueryBuilder("energyData");
  queryBuilder.where("energyData.meterId = :meterId", { meterId });

  if (params.startTime) {
    queryBuilder.andWhere("energyData.timestamp >= :startTime", { startTime: params.startTime });
  }

  if (params.endTime) {
    queryBuilder.andWhere("energyData.timestamp <= :endTime", { endTime: params.endTime });
  }

  if (params.granularity) {
    queryBuilder.andWhere("energyData.granularity = :granularity", { granularity: params.granularity });
  }

  queryBuilder.orderBy("energyData.timestamp", "DESC").skip(skip).take(pageSize);

  const [data, total] = await queryBuilder.getManyAndCount();

  return { list: data, total, page, pageSize };
};

export const bindMeter = async (id: number, input: BindMeterInput) => {
  const meter = await getMeterById(id);

  if (input.enterpriseId !== undefined) {
    meter.enterpriseId = input.enterpriseId;
  }

  if (input.buildingId !== undefined) {
    meter.buildingId = input.buildingId;
  }

  if (input.locationType) {
    meter.locationType = input.locationType as any;
  }

  return await meterRepository.save(meter);
};

export const batchImportMeters = async (items: BatchImportMeterItem[]) => {
  const results: { success: boolean; meterCode: string; message?: string }[] = [];

  for (const item of items) {
    try {
      const existingMeter = await meterRepository.findOne({ where: { meterCode: item.meterCode } });
      if (existingMeter) {
        results.push({ success: false, meterCode: item.meterCode, message: "表计编号已存在" });
        continue;
      }

      const meter = meterRepository.create({
        ...item,
        currentReading: 0,
      } as any);

      await meterRepository.save(meter);
      results.push({ success: true, meterCode: item.meterCode });
    } catch (error: any) {
      results.push({ success: false, meterCode: item.meterCode, message: error.message });
    }
  }

  const successCount = results.filter((r) => r.success).length;
  const failCount = results.filter((r) => !r.success).length;

  return {
    total: items.length,
    successCount,
    failCount,
    details: results,
  };
};
