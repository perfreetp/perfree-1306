import { AppDataSource } from "../config/data-source";
import { EnergyQuota, QuotaType, QuotaPeriod } from "../entities/EnergyQuota.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const quotaRepository = AppDataSource.getRepository(EnergyQuota);

export interface CreateQuotaInput {
  quotaType: QuotaType;
  period: QuotaPeriod;
  buildingId?: number;
  enterpriseId?: number;
  year: number;
  month?: number;
  quotaAmount: number;
  usedAmount?: number;
  warningThreshold?: number;
  description?: string;
  active?: boolean;
}

export interface UpdateQuotaInput extends Partial<CreateQuotaInput> {}

export interface BatchAllocateItem {
  enterpriseId: number;
  buildingId?: number;
  quotaAmount: number;
}

export interface BatchAllocateInput {
  quotaType: QuotaType;
  period: QuotaPeriod;
  year: number;
  month?: number;
  warningThreshold?: number;
  items: BatchAllocateItem[];
}

export const createQuota = async (input: CreateQuotaInput) => {
  const existing = await quotaRepository.findOne({
    where: {
      quotaType: input.quotaType,
      period: input.period,
      year: input.year,
      month: input.month,
      enterpriseId: input.enterpriseId,
      buildingId: input.buildingId,
      active: true,
    },
  });

  if (existing) {
    throw new AppError("该周期已有相同类型的定额", 400);
  }

  const quota = quotaRepository.create({
    ...input,
    usedAmount: input.usedAmount ?? 0,
    warningThreshold: input.warningThreshold ?? 80,
    active: input.active ?? true,
  });

  return await quotaRepository.save(quota);
};

export const getQuotaById = async (id: number) => {
  const quota = await quotaRepository.findOne({ where: { id } });
  if (!quota) {
    throw new AppError("定额不存在", 404);
  }
  return quota;
};

export const listQuotas = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);

  const where: any = {};
  if (params.quotaType) where.quotaType = params.quotaType;
  if (params.period) where.period = params.period;
  if (params.year) where.year = Number(params.year);
  if (params.month) where.month = Number(params.month);
  if (params.enterpriseId) where.enterpriseId = Number(params.enterpriseId);
  if (params.buildingId) where.buildingId = Number(params.buildingId);
  if (params.active !== undefined) where.active = params.active === "true";

  const [quotas, total] = await quotaRepository.findAndCount({
    where,
    skip,
    take: pageSize,
    order: { createdAt: "DESC" },
  });

  return { list: quotas, total, page, pageSize };
};

export const updateQuota = async (id: number, input: UpdateQuotaInput) => {
  const quota = await getQuotaById(id);
  quotaRepository.merge(quota, input);
  return await quotaRepository.save(quota);
};

export const deleteQuota = async (id: number) => {
  const quota = await getQuotaById(id);
  await quotaRepository.remove(quota);
  return true;
};

export const getQuotaUsage = async (enterpriseId: number, params: any = {}) => {
  const where: any = { enterpriseId, active: true };
  if (params.quotaType) where.quotaType = params.quotaType;
  if (params.period) where.period = params.period;
  if (params.year) where.year = Number(params.year);

  const quotas = await quotaRepository.find({
    where,
    order: { year: "DESC", month: "DESC" },
  });

  const usageList = quotas.map((quota) => {
    const usagePercent = quota.quotaAmount > 0 ? (Number(quota.usedAmount) / Number(quota.quotaAmount)) * 100 : 0;
    const remainingAmount = Number(quota.quotaAmount) - Number(quota.usedAmount);
    const isWarning = usagePercent >= Number(quota.warningThreshold);
    const isExceeded = usagePercent >= 100;

    return {
      ...quota,
      usagePercent: Number(usagePercent.toFixed(2)),
      remainingAmount: Number(remainingAmount.toFixed(4)),
      isWarning,
      isExceeded,
    };
  });

  const summary = {
    totalQuota: usageList.reduce((sum, item) => sum + Number(item.quotaAmount), 0),
    totalUsed: usageList.reduce((sum, item) => sum + Number(item.usedAmount), 0),
    warningCount: usageList.filter((item) => item.isWarning).length,
    exceededCount: usageList.filter((item) => item.isExceeded).length,
  };

  return {
    list: usageList,
    summary,
  };
};

export const batchAllocate = async (input: BatchAllocateInput) => {
  const results = [];
  const errors = [];

  for (const item of input.items) {
    try {
      const quota = await createQuota({
        quotaType: input.quotaType,
        period: input.period,
        year: input.year,
        month: input.month,
        enterpriseId: item.enterpriseId,
        buildingId: item.buildingId,
        quotaAmount: item.quotaAmount,
        warningThreshold: input.warningThreshold,
      });
      results.push(quota);
    } catch (error: any) {
      errors.push({
        enterpriseId: item.enterpriseId,
        buildingId: item.buildingId,
        error: error.message,
      });
    }
  }

  return {
    successCount: results.length,
    failCount: errors.length,
    results,
    errors,
  };
};
