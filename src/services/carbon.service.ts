import { AppDataSource } from "../config/data-source";
import { CarbonData, CarbonBudget, CarbonSourceType, CarbonScope } from "../entities/Carbon.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const carbonDataRepository = AppDataSource.getRepository(CarbonData);
const carbonBudgetRepository = AppDataSource.getRepository(CarbonBudget);

export interface CreateCarbonDataInput {
  buildingId?: number;
  enterpriseId?: number;
  recordDate: Date;
  sourceType: CarbonSourceType;
  scope: CarbonScope;
  energyConsumption: number;
  energyUnit?: string;
  emissionFactor: number;
  carbonEmission?: number;
  carbonUnit?: string;
  description?: string;
}

export interface CreateCarbonBudgetInput {
  year: number;
  enterpriseId?: number;
  buildingId?: number;
  totalBudget: number;
  usedBudget?: number;
  remainingBudget?: number;
  warningThreshold?: number;
  unit?: string;
  active?: boolean;
}

export interface UpdateCarbonBudgetInput extends Partial<CreateCarbonBudgetInput> {}

export interface CalculateCarbonInput {
  sourceType: CarbonSourceType;
  energyConsumption: number;
  energyUnit?: string;
  emissionFactor?: number;
}

export interface BudgetAllocateItem {
  enterpriseId?: number;
  buildingId?: number;
  budgetAmount: number;
}

export interface BudgetAllocateInput {
  year: number;
  totalBudget: number;
  warningThreshold?: number;
  items: BudgetAllocateItem[];
}

const EMISSION_FACTORS: Record<CarbonSourceType, number> = {
  electricity: 0.5839,
  gas: 2.1622,
  heat: 0.11,
  water: 0.91,
  scope2: 0.5839,
};

export const getEmissionFactor = (sourceType: CarbonSourceType): number => {
  return EMISSION_FACTORS[sourceType] || 0.5839;
};

export const calculateCarbonEmission = (input: CalculateCarbonInput) => {
  const emissionFactor = input.emissionFactor || getEmissionFactor(input.sourceType);
  const carbonEmission = input.energyConsumption * emissionFactor;

  return {
    sourceType: input.sourceType,
    energyConsumption: input.energyConsumption,
    energyUnit: input.energyUnit || "kWh",
    emissionFactor,
    carbonEmission: Number(carbonEmission.toFixed(4)),
    carbonUnit: "kgCO2e",
  };
};

export const addCarbonData = async (input: CreateCarbonDataInput) => {
  const emissionFactor = input.emissionFactor || getEmissionFactor(input.sourceType);
  const carbonEmission = input.carbonEmission ?? input.energyConsumption * emissionFactor;

  const carbonData = carbonDataRepository.create({
    ...input,
    energyUnit: input.energyUnit || "kWh",
    emissionFactor,
    carbonEmission,
    carbonUnit: input.carbonUnit || "kgCO2e",
  });

  return await carbonDataRepository.save(carbonData);
};

export const getCarbonDataList = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);

  const where: any = {};
  if (params.enterpriseId) where.enterpriseId = Number(params.enterpriseId);
  if (params.buildingId) where.buildingId = Number(params.buildingId);
  if (params.sourceType) where.sourceType = params.sourceType;
  if (params.scope) where.scope = params.scope;
  if (params.startDate) where.recordDate = where.recordDate || {};
  if (params.endDate) where.recordDate = where.recordDate || {};

  const queryBuilder = carbonDataRepository.createQueryBuilder("carbon_data");

  if (params.enterpriseId) {
    queryBuilder.andWhere("carbon_data.enterpriseId = :enterpriseId", {
      enterpriseId: params.enterpriseId,
    });
  }
  if (params.buildingId) {
    queryBuilder.andWhere("carbon_data.buildingId = :buildingId", {
      buildingId: params.buildingId,
    });
  }
  if (params.sourceType) {
    queryBuilder.andWhere("carbon_data.sourceType = :sourceType", {
      sourceType: params.sourceType,
    });
  }
  if (params.scope) {
    queryBuilder.andWhere("carbon_data.scope = :scope", { scope: params.scope });
  }
  if (params.startDate) {
    queryBuilder.andWhere("carbon_data.recordDate >= :startDate", {
      startDate: params.startDate,
    });
  }
  if (params.endDate) {
    queryBuilder.andWhere("carbon_data.recordDate <= :endDate", {
      endDate: params.endDate,
    });
  }

  queryBuilder.orderBy("carbon_data.recordDate", "DESC").skip(skip).take(pageSize);

  const [list, total] = await queryBuilder.getManyAndCount();

  return { list, total, page, pageSize };
};

export const getCarbonSummary = async (params: any = {}) => {
  const queryBuilder = carbonDataRepository.createQueryBuilder("carbon_data");

  if (params.enterpriseId) {
    queryBuilder.andWhere("carbon_data.enterpriseId = :enterpriseId", {
      enterpriseId: params.enterpriseId,
    });
  }
  if (params.buildingId) {
    queryBuilder.andWhere("carbon_data.buildingId = :buildingId", {
      buildingId: params.buildingId,
    });
  }
  if (params.year) {
    queryBuilder.andWhere("strftime('%Y', carbon_data.recordDate) = :year", {
      year: String(params.year),
    });
  }
  if (params.month) {
    queryBuilder.andWhere("strftime('%m', carbon_data.recordDate) = :month", {
      month: String(params.month).padStart(2, "0"),
    });
  }

  const allData = await queryBuilder.getMany();

  const totalEmission = allData.reduce((sum, item) => sum + Number(item.carbonEmission), 0);

  const bySourceType: Record<string, number> = {};
  const byScope: Record<string, number> = {};

  for (const item of allData) {
    bySourceType[item.sourceType] = (bySourceType[item.sourceType] || 0) + Number(item.carbonEmission);
    byScope[item.scope] = (byScope[item.scope] || 0) + Number(item.carbonEmission);
  }

  const sourceTypeBreakdown = Object.entries(bySourceType).map(([type, emission]) => ({
    sourceType: type,
    emission: Number(emission.toFixed(4)),
    percentage: totalEmission > 0 ? Number(((emission / totalEmission) * 100).toFixed(2)) : 0,
  }));

  const scopeBreakdown = Object.entries(byScope).map(([scope, emission]) => ({
    scope,
    emission: Number(emission.toFixed(4)),
    percentage: totalEmission > 0 ? Number(((emission / totalEmission) * 100).toFixed(2)) : 0,
  }));

  const totalEnergyConsumption = allData.reduce(
    (sum, item) => sum + Number(item.energyConsumption),
    0
  );

  const recordCount = allData.length;

  return {
    totalEmission: Number(totalEmission.toFixed(4)),
    totalEnergyConsumption: Number(totalEnergyConsumption.toFixed(4)),
    recordCount,
    carbonUnit: "kgCO2e",
    energyUnit: "kWh",
    sourceTypeBreakdown,
    scopeBreakdown,
  };
};

export const createCarbonBudget = async (input: CreateCarbonBudgetInput) => {
  const existing = await carbonBudgetRepository.findOne({
    where: {
      year: input.year,
      enterpriseId: input.enterpriseId,
      buildingId: input.buildingId,
      active: true,
    },
  });

  if (existing) {
    throw new AppError("该年度已有碳预算配置", 400);
  }

  const remainingBudget = input.remainingBudget ?? input.totalBudget - (input.usedBudget || 0);

  const budget = carbonBudgetRepository.create({
    ...input,
    usedBudget: input.usedBudget ?? 0,
    remainingBudget,
    warningThreshold: input.warningThreshold ?? 80,
    unit: input.unit || "tCO2e",
    active: input.active ?? true,
  });

  return await carbonBudgetRepository.save(budget);
};

export const getCarbonBudgetById = async (id: number) => {
  const budget = await carbonBudgetRepository.findOne({ where: { id } });
  if (!budget) {
    throw new AppError("碳预算不存在", 404);
  }
  return budget;
};

export const listCarbonBudgets = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);

  const where: any = {};
  if (params.year) where.year = Number(params.year);
  if (params.enterpriseId) where.enterpriseId = Number(params.enterpriseId);
  if (params.buildingId) where.buildingId = Number(params.buildingId);
  if (params.active !== undefined) where.active = params.active === "true";

  const [budgets, total] = await carbonBudgetRepository.findAndCount({
    where,
    skip,
    take: pageSize,
    order: { year: "DESC" },
  });

  return { list: budgets, total, page, pageSize };
};

export const updateCarbonBudget = async (id: number, input: UpdateCarbonBudgetInput) => {
  const budget = await getCarbonBudgetById(id);

  const updateData: any = { ...input };

  if (input.totalBudget !== undefined || input.usedBudget !== undefined) {
    const total = input.totalBudget ?? budget.totalBudget;
    const used = input.usedBudget ?? budget.usedBudget;
    updateData.remainingBudget = Number(total) - Number(used);
  }

  carbonBudgetRepository.merge(budget, updateData);
  return await carbonBudgetRepository.save(budget);
};

export const allocateCarbonBudgets = async (input: BudgetAllocateInput) => {
  const results = [];
  const errors = [];
  let totalAllocated = 0;

  for (const item of input.items) {
    totalAllocated += item.budgetAmount;
  }

  if (totalAllocated > input.totalBudget) {
    throw new AppError("分配的预算总额超过总预算", 400);
  }

  for (const item of input.items) {
    try {
      const budget = await createCarbonBudget({
        year: input.year,
        enterpriseId: item.enterpriseId,
        buildingId: item.buildingId,
        totalBudget: item.budgetAmount,
        warningThreshold: input.warningThreshold,
      });
      results.push(budget);
    } catch (error: any) {
      errors.push({
        enterpriseId: item.enterpriseId,
        buildingId: item.buildingId,
        budgetAmount: item.budgetAmount,
        error: error.message,
      });
    }
  }

  return {
    totalBudget: input.totalBudget,
    totalAllocated,
    remainingBudget: input.totalBudget - totalAllocated,
    successCount: results.length,
    failCount: errors.length,
    results,
    errors,
  };
};
