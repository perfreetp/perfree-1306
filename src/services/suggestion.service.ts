import { AppDataSource } from "../config/data-source";
import { EnergySuggestion, SuggestionCategory, SuggestionPriority, SuggestionStatus } from "../entities/EnergySuggestion.entity";
import { EnergyData } from "../entities/EnergyData.entity";
import { EnergyAnomaly } from "../entities/EnergyAnomaly.entity";
import { AppError } from "../middleware/errorHandler";

const suggestionRepository = AppDataSource.getRepository(EnergySuggestion);
const energyDataRepository = AppDataSource.getRepository(EnergyData);
const anomalyRepository = AppDataSource.getRepository(EnergyAnomaly);

export interface SuggestionQueryParams {
  category?: string;
  priority?: string;
  status?: string;
  enterpriseId?: string;
  buildingId?: string;
  deviceId?: string;
  page?: string;
  pageSize?: string;
}

export interface CreateSuggestionInput {
  category?: SuggestionCategory;
  priority?: SuggestionPriority;
  status?: SuggestionStatus;
  enterpriseId?: number;
  buildingId?: number;
  deviceId?: number;
  title: string;
  description: string;
  implementationSteps?: string;
  estimatedSavingsPercent?: number;
  estimatedSavingsAmount?: number;
  savingsUnit?: string;
  implementationCost?: number;
  paybackPeriodMonths?: number;
  assignedTo?: number;
  targetDate?: Date;
  completedDate?: Date;
  resultNotes?: string;
}

export interface UpdateSuggestionInput {
  category?: SuggestionCategory;
  priority?: SuggestionPriority;
  status?: SuggestionStatus;
  title?: string;
  description?: string;
  implementationSteps?: string;
  estimatedSavingsPercent?: number;
  estimatedSavingsAmount?: number;
  savingsUnit?: string;
  implementationCost?: number;
  paybackPeriodMonths?: number;
  assignedTo?: number;
  targetDate?: Date;
  completedDate?: Date;
  resultNotes?: string;
}

export interface GenerateSuggestionParams {
  enterpriseId?: string;
  buildingId?: string;
  categories?: string[];
  count?: number;
}

export interface SuggestionStatsParams {
  enterpriseId?: string;
  buildingId?: string;
  startDate?: string;
  endDate?: string;
}

const getPaginationParams = (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || parseInt(process.env.PAGE_SIZE || "20");
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
};

export const getSuggestionList = async (params: SuggestionQueryParams) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const queryBuilder = suggestionRepository.createQueryBuilder("suggestion");

  if (params.category) {
    queryBuilder.andWhere("suggestion.category = :category", { category: params.category });
  }

  if (params.priority) {
    queryBuilder.andWhere("suggestion.priority = :priority", { priority: params.priority });
  }

  if (params.status) {
    queryBuilder.andWhere("suggestion.status = :status", { status: params.status });
  }

  if (params.enterpriseId) {
    queryBuilder.andWhere("suggestion.enterpriseId = :enterpriseId", { enterpriseId: parseInt(params.enterpriseId) });
  }

  if (params.buildingId) {
    queryBuilder.andWhere("suggestion.buildingId = :buildingId", { buildingId: parseInt(params.buildingId) });
  }

  if (params.deviceId) {
    queryBuilder.andWhere("suggestion.deviceId = :deviceId", { deviceId: parseInt(params.deviceId) });
  }

  queryBuilder.orderBy("suggestion.priority", "DESC").addOrderBy("suggestion.createdAt", "DESC");

  const [list, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list, total, page, pageSize };
};

export const getSuggestionById = async (id: number) => {
  const suggestion = await suggestionRepository.findOne({ where: { id } });
  if (!suggestion) {
    throw new AppError("节能建议不存在", 404);
  }
  return suggestion;
};

export const createSuggestion = async (input: CreateSuggestionInput) => {
  const suggestion = suggestionRepository.create({
    category: input.category || "equipment",
    priority: input.priority || "medium",
    status: input.status || "pending",
    enterpriseId: input.enterpriseId,
    buildingId: input.buildingId,
    deviceId: input.deviceId,
    title: input.title,
    description: input.description,
    implementationSteps: input.implementationSteps,
    estimatedSavingsPercent: input.estimatedSavingsPercent,
    estimatedSavingsAmount: input.estimatedSavingsAmount,
    savingsUnit: input.savingsUnit || "kWh",
    implementationCost: input.implementationCost,
    paybackPeriodMonths: input.paybackPeriodMonths,
    assignedTo: input.assignedTo,
    targetDate: input.targetDate,
    completedDate: input.completedDate,
    resultNotes: input.resultNotes,
  });

  if (suggestion.implementationCost && suggestion.estimatedSavingsAmount && suggestion.paybackPeriodMonths === undefined) {
    const monthlySavings = suggestion.estimatedSavingsAmount / 12;
    if (monthlySavings > 0) {
      suggestion.paybackPeriodMonths = parseFloat((suggestion.implementationCost / monthlySavings).toFixed(2));
    }
  }

  return await suggestionRepository.save(suggestion);
};

export const updateSuggestion = async (id: number, input: UpdateSuggestionInput) => {
  const suggestion = await getSuggestionById(id);

  if (input.category !== undefined) {
    suggestion.category = input.category;
  }
  if (input.priority !== undefined) {
    suggestion.priority = input.priority;
  }
  if (input.status !== undefined) {
    suggestion.status = input.status;
    if (input.status === "completed" && !suggestion.completedDate) {
      suggestion.completedDate = new Date();
    }
  }
  if (input.title !== undefined) {
    suggestion.title = input.title;
  }
  if (input.description !== undefined) {
    suggestion.description = input.description;
  }
  if (input.implementationSteps !== undefined) {
    suggestion.implementationSteps = input.implementationSteps;
  }
  if (input.estimatedSavingsPercent !== undefined) {
    suggestion.estimatedSavingsPercent = input.estimatedSavingsPercent;
  }
  if (input.estimatedSavingsAmount !== undefined) {
    suggestion.estimatedSavingsAmount = input.estimatedSavingsAmount;
  }
  if (input.savingsUnit !== undefined) {
    suggestion.savingsUnit = input.savingsUnit;
  }
  if (input.implementationCost !== undefined) {
    suggestion.implementationCost = input.implementationCost;
  }
  if (input.paybackPeriodMonths !== undefined) {
    suggestion.paybackPeriodMonths = input.paybackPeriodMonths;
  }
  if (input.assignedTo !== undefined) {
    suggestion.assignedTo = input.assignedTo;
  }
  if (input.targetDate !== undefined) {
    suggestion.targetDate = input.targetDate;
  }
  if (input.completedDate !== undefined) {
    suggestion.completedDate = input.completedDate;
  }
  if (input.resultNotes !== undefined) {
    suggestion.resultNotes = input.resultNotes;
  }

  if (suggestion.implementationCost && suggestion.estimatedSavingsAmount && !suggestion.paybackPeriodMonths) {
    const monthlySavings = suggestion.estimatedSavingsAmount / 12;
    if (monthlySavings > 0) {
      suggestion.paybackPeriodMonths = parseFloat((suggestion.implementationCost / monthlySavings).toFixed(2));
    }
  }

  return await suggestionRepository.save(suggestion);
};

export const deleteSuggestion = async (id: number) => {
  const suggestion = await getSuggestionById(id);
  await suggestionRepository.remove(suggestion);
  return true;
};

export const getSuggestionStatsSummary = async (params: SuggestionStatsParams) => {
  const { enterpriseId, buildingId, startDate, endDate } = params;

  const baseQuery = suggestionRepository.createQueryBuilder("suggestion");

  if (enterpriseId) {
    baseQuery.andWhere("suggestion.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    baseQuery.andWhere("suggestion.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (startDate) {
    baseQuery.andWhere("suggestion.createdAt >= :startDate", { startDate });
  }

  if (endDate) {
    baseQuery.andWhere("suggestion.createdAt <= :endDate", { endDate });
  }

  const totalCount = await baseQuery.getCount();

  const statusQuery = baseQuery.clone();
  statusQuery.select("suggestion.status", "status").addSelect("COUNT(*)", "count").groupBy("suggestion.status");
  const statusStats = await statusQuery.getRawMany();

  const priorityQuery = baseQuery.clone();
  priorityQuery.select("suggestion.priority", "priority").addSelect("COUNT(*)", "count").groupBy("suggestion.priority");
  const priorityStats = await priorityQuery.getRawMany();

  const categoryQuery = baseQuery.clone();
  categoryQuery.select("suggestion.category", "category").addSelect("COUNT(*)", "count").groupBy("suggestion.category");
  const categoryStats = await categoryQuery.getRawMany();

  const savingsQuery = baseQuery.clone();
  savingsQuery.select("SUM(suggestion.estimatedSavingsAmount)", "totalSavings").addSelect("AVG(suggestion.estimatedSavingsPercent)", "avgSavingsPercent");
  const savingsResult = await savingsQuery.getRawOne();

  const costQuery = baseQuery.clone();
  costQuery.select("SUM(suggestion.implementationCost)", "totalCost").addSelect("AVG(suggestion.paybackPeriodMonths)", "avgPaybackPeriod");
  const costResult = await costQuery.getRawOne();

  const statusMap: Record<string, number> = {};
  statusStats.forEach((item: any) => {
    statusMap[item.status] = parseInt(item.count);
  });

  const priorityMap: Record<string, number> = {};
  priorityStats.forEach((item: any) => {
    priorityMap[item.priority] = parseInt(item.count);
  });

  const categoryMap: Record<string, number> = {};
  categoryStats.forEach((item: any) => {
    categoryMap[item.category] = parseInt(item.count);
  });

  return {
    total: totalCount,
    byStatus: statusMap,
    byPriority: priorityMap,
    byCategory: categoryMap,
    totalEstimatedSavings: parseFloat(savingsResult?.totalSavings || 0),
    avgSavingsPercent: parseFloat(savingsResult?.avgSavingsPercent || 0),
    totalImplementationCost: parseFloat(costResult?.totalCost || 0),
    avgPaybackPeriodMonths: parseFloat(costResult?.avgPaybackPeriod || 0),
  };
};

export const generateSuggestions = async (params: GenerateSuggestionParams) => {
  const { enterpriseId, buildingId, categories, count = 10 } = params;

  const enabledCategories = categories || ["lighting", "hvac", "equipment", "management"];

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const energyQuery = energyDataRepository.createQueryBuilder("energyData");
  energyQuery.where("energyData.timestamp >= :startTime", { startTime: thirtyDaysAgo });
  energyQuery.andWhere("energyData.granularity = :granularity", { granularity: "day" });

  if (enterpriseId) {
    energyQuery.andWhere("energyData.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    energyQuery.andWhere("energyData.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  energyQuery.select("SUM(energyData.consumption)", "totalConsumption").addSelect("AVG(energyData.consumption)", "avgDailyConsumption");
  const energyResult = await energyQuery.getRawOne();
  const totalConsumption = parseFloat(energyResult?.totalConsumption || 0);

  const anomalyQuery = anomalyRepository.createQueryBuilder("anomaly");
  anomalyQuery.where("anomaly.status != :status", { status: "resolved" });
  anomalyQuery.andWhere("anomaly.detectedAt >= :startTime", { startTime: thirtyDaysAgo });

  if (enterpriseId) {
    anomalyQuery.andWhere("anomaly.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    anomalyQuery.andWhere("anomaly.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  const anomalyCount = await anomalyQuery.getCount();

  const suggestionTemplates = [
    {
      category: "lighting" as SuggestionCategory,
      title: "更换LED照明灯具",
      description: "将传统荧光灯、白炽灯更换为高效LED灯具，可显著降低照明能耗。",
      implementationSteps: "1. 进行照明系统现状评估\n2. 选择合适的LED灯具型号\n3. 制定更换计划，分批实施\n4. 更换后进行效果验证",
      estimatedSavingsPercent: 40,
      priority: "high" as SuggestionPriority,
      implementationCostBase: 5000,
    },
    {
      category: "hvac" as SuggestionCategory,
      title: "优化空调运行策略",
      description: "根据办公时间和人员分布，优化空调启停时间和温度设置，避免无效制冷/制热。",
      implementationSteps: "1. 分析空调使用习惯和能耗数据\n2. 制定分时段温度控制策略\n3. 安装智能温控装置\n4. 定期检查空调滤网和系统状态",
      estimatedSavingsPercent: 15,
      priority: "high" as SuggestionPriority,
      implementationCostBase: 3000,
    },
    {
      category: "hvac" as SuggestionCategory,
      title: "加装变频控制系统",
      description: "为空调、水泵等设备加装变频控制系统，根据实际负荷调节运行频率。",
      implementationSteps: "1. 评估设备适配性\n2. 选型并采购变频设备\n3. 安装调试\n4. 节能效果验证",
      estimatedSavingsPercent: 20,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 20000,
    },
    {
      category: "equipment" as SuggestionCategory,
      title: "设备待机能耗治理",
      description: "减少设备待机能耗，使用智能插座或定时开关控制非工作时间的设备供电。",
      implementationSteps: "1. 排查待机能耗设备\n2. 安装智能插座和定时开关\n3. 制定设备断电管理制度\n4. 定期检查执行情况",
      estimatedSavingsPercent: 8,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 2000,
    },
    {
      category: "equipment" as SuggestionCategory,
      title: "更新高能耗老旧设备",
      description: "对使用年限长、能效低的老旧设备进行更新换代，选用高能效等级设备。",
      implementationSteps: "1. 普查老旧设备清单\n2. 评估设备能效和使用状况\n3. 制定更新计划和预算\n4. 分批实施更新",
      estimatedSavingsPercent: 25,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 50000,
    },
    {
      category: "management" as SuggestionCategory,
      title: "建立能耗考核制度",
      description: "建立部门级能耗考核和奖惩制度，提高全员节能意识。",
      implementationSteps: "1. 制定能耗考核指标\n2. 安装分项计量装置\n3. 定期公布各部门能耗数据\n4. 实施节能奖惩措施",
      estimatedSavingsPercent: 10,
      priority: "high" as SuggestionPriority,
      implementationCostBase: 500,
    },
    {
      category: "management" as SuggestionCategory,
      title: "开展节能培训与宣传",
      description: "定期开展节能知识培训和宣传活动，培养员工节能习惯。",
      implementationSteps: "1. 制定节能培训计划\n2. 制作节能宣传材料\n3. 组织培训和宣传活动\n4. 收集反馈，持续改进",
      estimatedSavingsPercent: 5,
      priority: "low" as SuggestionPriority,
      implementationCostBase: 1000,
    },
    {
      category: "process" as SuggestionCategory,
      title: "优化生产工艺流程",
      description: "通过工艺优化和流程再造，减少生产过程中的能源浪费。",
      implementationSteps: "1. 分析生产工艺能耗分布\n2. 识别节能优化点\n3. 制定工艺改进方案\n4. 试点实施并评估效果",
      estimatedSavingsPercent: 18,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 30000,
    },
    {
      category: "renewable" as SuggestionCategory,
      title: "安装屋顶光伏发电系统",
      description: "利用建筑屋顶安装光伏发电系统，自发自用降低电网用电。",
      implementationSteps: "1. 勘察屋顶条件和电网接入条件\n2. 设计光伏发电系统方案\n3. 施工安装\n4. 并网调试和验收",
      estimatedSavingsPercent: 30,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 100000,
    },
    {
      category: "lighting" as SuggestionCategory,
      title: "实施照明分区控制",
      description: "根据不同区域的使用需求，实施分区照明控制，避免无人区域长明灯。",
      implementationSteps: "1. 进行照明区域划分\n2. 安装分区开关和感应装置\n3. 设置合理的控制策略\n4. 定期检查和调整",
      estimatedSavingsPercent: 20,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 3000,
    },
    {
      category: "hvac" as SuggestionCategory,
      title: "加强建筑隔热保温",
      description: "改善建筑围护结构的隔热保温性能，减少空调冷热负荷。",
      implementationSteps: "1. 检测建筑热工性能\n2. 制定隔热保温改造方案\n3. 实施改造工程\n4. 效果验证",
      estimatedSavingsPercent: 15,
      priority: "low" as SuggestionPriority,
      implementationCostBase: 80000,
    },
    {
      category: "equipment" as SuggestionCategory,
      title: "空压机系统节能改造",
      description: "对空压机系统进行节能改造，包括变频控制、余热回收等措施。",
      implementationSteps: "1. 评估空压机系统现状\n2. 制定节能改造方案\n3. 实施改造\n4. 节能效果验证",
      estimatedSavingsPercent: 22,
      priority: "medium" as SuggestionPriority,
      implementationCostBase: 40000,
    },
  ];

  const filteredTemplates = suggestionTemplates.filter(t => enabledCategories.includes(t.category));

  const selectedTemplates = filteredTemplates.slice(0, count);

  const generatedSuggestions: EnergySuggestion[] = [];

  for (const template of selectedTemplates) {
    const estimatedSavingsAmount = totalConsumption > 0
      ? parseFloat(((totalConsumption * template.estimatedSavingsPercent) / 100).toFixed(4))
      : 0;

    const paybackPeriodMonths = template.implementationCostBase > 0 && estimatedSavingsAmount > 0
      ? parseFloat((template.implementationCostBase / (estimatedSavingsAmount / 12)).toFixed(2))
      : undefined;

    const suggestion = suggestionRepository.create({
      category: template.category,
      priority: template.priority,
      status: "pending",
      enterpriseId: enterpriseId ? parseInt(enterpriseId) : undefined,
      buildingId: buildingId ? parseInt(buildingId) : undefined,
      title: template.title,
      description: template.description,
      implementationSteps: template.implementationSteps,
      estimatedSavingsPercent: template.estimatedSavingsPercent,
      estimatedSavingsAmount: estimatedSavingsAmount || undefined,
      savingsUnit: "kWh",
      implementationCost: template.implementationCostBase,
      paybackPeriodMonths,
    });

    const saved = await suggestionRepository.save(suggestion);
    generatedSuggestions.push(saved);
  }

  if (anomalyCount > 0) {
    const anomalySuggestion = suggestionRepository.create({
      category: "management",
      priority: "high",
      status: "pending",
      enterpriseId: enterpriseId ? parseInt(enterpriseId) : undefined,
      buildingId: buildingId ? parseInt(buildingId) : undefined,
      title: "及时处理用电异常告警",
      description: `当前存在 ${anomalyCount} 条未处理的用电异常记录，建议及时排查和处理，避免能源浪费和安全隐患。`,
      implementationSteps: "1. 查看异常告警详情\n2. 现场排查异常原因\n3. 制定处理方案并实施\n4. 记录处理结果，关闭告警",
      estimatedSavingsPercent: 5,
      savingsUnit: "kWh",
    });

    const saved = await suggestionRepository.save(anomalySuggestion);
    generatedSuggestions.push(saved);
  }

  return {
    generated: generatedSuggestions.length,
    basedOn: {
      historicalDays: 30,
      totalConsumption,
      anomalyCount,
    },
    suggestions: generatedSuggestions,
  };
};
