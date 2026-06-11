import { AppDataSource } from "../config/data-source";
import { Enterprise } from "../entities/Enterprise.entity";
import { MonthlyReport } from "../entities/MonthlyReport.entity";
import { EnergyData } from "../entities/EnergyData.entity";
import { Bill } from "../entities/Bill.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const enterpriseRepository = AppDataSource.getRepository(Enterprise);
const reportRepository = AppDataSource.getRepository(MonthlyReport);
const energyDataRepository = AppDataSource.getRepository(EnergyData);
const billRepository = AppDataSource.getRepository(Bill);

interface RankingItem {
  rank: number;
  enterpriseId: number;
  enterpriseName: string;
  value: number;
  unit: string;
  changeRate?: number;
}

const getEnterpriseNameMap = async (): Promise<Map<number, string>> => {
  const enterprises = await enterpriseRepository.find({ select: ["id", "name"] });
  const nameMap = new Map<number, string>();
  enterprises.forEach(e => nameMap.set(e.id, e.name));
  return nameMap;
};

export const getEnergyRanking = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { year, month, energyType = "electricity", dimension = "total" } = params;

  if (!year || !month) {
    throw new AppError("请指定年份和月份", 400);
  }

  const nameMap = await getEnterpriseNameMap();

  let rankingData: { enterpriseId: number; value: number }[] = [];

  if (dimension === "total" || dimension === "consumption") {
    const reports = await reportRepository
      .createQueryBuilder("report")
      .select("report.enterpriseId", "enterpriseId")
      .addSelect(
        energyType === "electricity" ? "report.electricityConsumption" :
        energyType === "gas" ? "report.gasConsumption" :
        energyType === "heat" ? "report.heatConsumption" :
        "report.waterConsumption",
        "value"
      )
      .where("report.year = :year", { year: Number(year) })
      .andWhere("report.month = :month", { month: Number(month) })
      .andWhere("report.enterpriseId IS NOT NULL")
      .orderBy("value", "DESC")
      .getRawMany();

    rankingData = reports.map((r: any) => ({
      enterpriseId: Number(r.enterpriseId),
      value: parseFloat(r.value) || 0,
    }));
  } else if (dimension === "unitArea") {
    const reports = await reportRepository
      .createQueryBuilder("report")
      .innerJoin(Enterprise, "enterprise", "enterprise.id = report.enterpriseId")
      .select("report.enterpriseId", "enterpriseId")
      .addSelect(
        `CASE WHEN enterprise.area > 0 THEN 
          (${energyType === "electricity" ? "report.electricityConsumption" :
            energyType === "gas" ? "report.gasConsumption" :
            energyType === "heat" ? "report.heatConsumption" :
            "report.waterConsumption"}) / enterprise.area
        ELSE 0 END`,
        "value"
      )
      .where("report.year = :year", { year: Number(year) })
      .andWhere("report.month = :month", { month: Number(month) })
      .andWhere("report.enterpriseId IS NOT NULL")
      .orderBy("value", "DESC")
      .getRawMany();

    rankingData = reports.map((r: any) => ({
      enterpriseId: Number(r.enterpriseId),
      value: parseFloat(r.value) || 0,
    }));
  } else if (dimension === "perCapita") {
    const reports = await reportRepository
      .createQueryBuilder("report")
      .innerJoin(Enterprise, "enterprise", "enterprise.id = report.enterpriseId")
      .select("report.enterpriseId", "enterpriseId")
      .addSelect(
        `CASE WHEN enterprise.employeeCount > 0 THEN 
          (${energyType === "electricity" ? "report.electricityConsumption" :
            energyType === "gas" ? "report.gasConsumption" :
            energyType === "heat" ? "report.heatConsumption" :
            "report.waterConsumption"}) / enterprise.employeeCount
        ELSE 0 END`,
        "value"
      )
      .where("report.year = :year", { year: Number(year) })
      .andWhere("report.month = :month", { month: Number(month) })
      .andWhere("report.enterpriseId IS NOT NULL")
      .orderBy("value", "DESC")
      .getRawMany();

    rankingData = reports.map((r: any) => ({
      enterpriseId: Number(r.enterpriseId),
      value: parseFloat(r.value) || 0,
    }));
  }

  const unit = energyType === "electricity" ? "kWh" :
               energyType === "gas" ? "m³" :
               energyType === "heat" ? "GJ" : "m³";

  const rankingList: RankingItem[] = rankingData.map((item, index) => ({
    rank: index + 1,
    enterpriseId: item.enterpriseId,
    enterpriseName: nameMap.get(item.enterpriseId) || "未知企业",
    value: item.value,
    unit: dimension === "unitArea" ? `${unit}/㎡` :
          dimension === "perCapita" ? `${unit}/人` : unit,
  }));

  const total = rankingList.length;
  const paginatedList = rankingList.slice(skip, skip + pageSize);

  return { list: paginatedList, total, page, pageSize, year, month, energyType, dimension };
};

export const getCarbonRanking = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { year, month, dimension = "total" } = params;

  if (!year || !month) {
    throw new AppError("请指定年份和月份", 400);
  }

  const nameMap = await getEnterpriseNameMap();

  let rankingData: { enterpriseId: number; value: number }[] = [];

  if (dimension === "total") {
    const reports = await reportRepository
      .createQueryBuilder("report")
      .select("report.enterpriseId", "enterpriseId")
      .addSelect("report.carbonEmission", "value")
      .where("report.year = :year", { year: Number(year) })
      .andWhere("report.month = :month", { month: Number(month) })
      .andWhere("report.enterpriseId IS NOT NULL")
      .orderBy("value", "DESC")
      .getRawMany();

    rankingData = reports.map((r: any) => ({
      enterpriseId: Number(r.enterpriseId),
      value: parseFloat(r.value) || 0,
    }));
  } else if (dimension === "unitArea") {
    const reports = await reportRepository
      .createQueryBuilder("report")
      .innerJoin(Enterprise, "enterprise", "enterprise.id = report.enterpriseId")
      .select("report.enterpriseId", "enterpriseId")
      .addSelect(
        "CASE WHEN enterprise.area > 0 THEN report.carbonEmission / enterprise.area ELSE 0 END",
        "value"
      )
      .where("report.year = :year", { year: Number(year) })
      .andWhere("report.month = :month", { month: Number(month) })
      .andWhere("report.enterpriseId IS NOT NULL")
      .orderBy("value", "DESC")
      .getRawMany();

    rankingData = reports.map((r: any) => ({
      enterpriseId: Number(r.enterpriseId),
      value: parseFloat(r.value) || 0,
    }));
  }

  const unit = dimension === "unitArea" ? "kgCO₂e/㎡" : "kgCO₂e";

  const rankingList: RankingItem[] = rankingData.map((item, index) => ({
    rank: index + 1,
    enterpriseId: item.enterpriseId,
    enterpriseName: nameMap.get(item.enterpriseId) || "未知企业",
    value: item.value,
    unit,
  }));

  const total = rankingList.length;
  const paginatedList = rankingList.slice(skip, skip + pageSize);

  return { list: paginatedList, total, page, pageSize, year, month, dimension };
};

export const getCostRanking = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { year, month, billType = "comprehensive" } = params;

  if (!year || !month) {
    throw new AppError("请指定年份和月份", 400);
  }

  const nameMap = await getEnterpriseNameMap();

  let queryBuilder = billRepository
    .createQueryBuilder("bill")
    .select("bill.enterpriseId", "enterpriseId")
    .addSelect("SUM(bill.totalAmount)", "value")
    .where("bill.year = :year", { year: Number(year) })
    .andWhere("bill.month = :month", { month: Number(month) })
    .andWhere("bill.enterpriseId IS NOT NULL");

  if (billType !== "comprehensive") {
    queryBuilder.andWhere("bill.billType = :billType", { billType });
  }

  const bills = await queryBuilder
    .groupBy("bill.enterpriseId")
    .orderBy("value", "DESC")
    .getRawMany();

  const rankingData = bills.map((b: any) => ({
    enterpriseId: Number(b.enterpriseId),
    value: parseFloat(b.value) || 0,
  }));

  const rankingList: RankingItem[] = rankingData.map((item, index) => ({
    rank: index + 1,
    enterpriseId: item.enterpriseId,
    enterpriseName: nameMap.get(item.enterpriseId) || "未知企业",
    value: item.value,
    unit: "元",
  }));

  const total = rankingList.length;
  const paginatedList = rankingList.slice(skip, skip + pageSize);

  return { list: paginatedList, total, page, pageSize, year, month, billType };
};

export const getEfficiencyRanking = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { year, month } = params;

  if (!year || !month) {
    throw new AppError("请指定年份和月份", 400);
  }

  const nameMap = await getEnterpriseNameMap();

  const reports = await reportRepository
    .createQueryBuilder("report")
    .innerJoin(Enterprise, "enterprise", "enterprise.id = report.enterpriseId")
    .select("report.enterpriseId", "enterpriseId")
    .addSelect("report.totalEnergyConsumption", "totalEnergy")
    .addSelect("enterprise.area", "area")
    .addSelect("enterprise.employeeCount", "employeeCount")
    .addSelect("report.totalCost", "totalCost")
    .where("report.year = :year", { year: Number(year) })
    .andWhere("report.month = :month", { month: Number(month) })
    .andWhere("report.enterpriseId IS NOT NULL")
    .getRawMany();

  const rankingData = reports.map((r: any) => {
    const totalEnergy = parseFloat(r.totalEnergy) || 0;
    const area = parseFloat(r.area) || 1;
    const employeeCount = parseInt(r.employeeCount) || 1;
    const totalCost = parseFloat(r.totalCost) || 0;

    const unitAreaEnergy = totalEnergy / area;
    const unitCostEnergy = totalCost > 0 ? totalEnergy / totalCost : 0;

    const efficiencyScore = 1000 - unitAreaEnergy * 10 + unitCostEnergy * 100;

    return {
      enterpriseId: Number(r.enterpriseId),
      value: Math.max(0, efficiencyScore),
      unitAreaEnergy,
      unitCostEnergy,
    };
  });

  rankingData.sort((a, b) => b.value - a.value);

  const rankingList: RankingItem[] = rankingData.map((item, index) => ({
    rank: index + 1,
    enterpriseId: item.enterpriseId,
    enterpriseName: nameMap.get(item.enterpriseId) || "未知企业",
    value: item.value,
    unit: "分",
  }));

  const total = rankingList.length;
  const paginatedList = rankingList.slice(skip, skip + pageSize);

  return { list: paginatedList, total, page, pageSize, year, month };
};

export const getRankingTrend = async (params: any) => {
  const { enterpriseId, rankingType = "energy", energyType = "electricity", months = 6 } = params;

  if (!enterpriseId) {
    throw new AppError("请指定企业ID", 400);
  }

  const enterprise = await enterpriseRepository.findOne({ where: { id: Number(enterpriseId) } });
  if (!enterprise) {
    throw new AppError("企业不存在", 404);
  }

  const now = new Date();
  const trendData: { year: number; month: number; value: number; rank?: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    let value = 0;

    if (rankingType === "energy") {
      const report = await reportRepository.findOne({
        where: { enterpriseId: Number(enterpriseId), year, month },
      });
      if (report) {
        value = energyType === "electricity" ? report.electricityConsumption :
                energyType === "gas" ? report.gasConsumption :
                energyType === "heat" ? report.heatConsumption :
                report.waterConsumption;
      }
    } else if (rankingType === "carbon") {
      const report = await reportRepository.findOne({
        where: { enterpriseId: Number(enterpriseId), year, month },
      });
      if (report) {
        value = report.carbonEmission;
      }
    } else if (rankingType === "cost") {
      const bills = await billRepository.find({
        where: { enterpriseId: Number(enterpriseId), year, month },
      });
      value = bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
    }

    trendData.push({ year, month, value });
  }

  for (const item of trendData) {
    let rank: number | undefined;

    if (rankingType === "energy") {
      const reports = await reportRepository
        .createQueryBuilder("report")
        .select("report.enterpriseId", "enterpriseId")
        .addSelect(
          energyType === "electricity" ? "report.electricityConsumption" :
          energyType === "gas" ? "report.gasConsumption" :
          energyType === "heat" ? "report.heatConsumption" :
          "report.waterConsumption",
          "value"
        )
        .where("report.year = :year", { year: item.year })
        .andWhere("report.month = :month", { month: item.month })
        .andWhere("report.enterpriseId IS NOT NULL")
        .orderBy("value", "DESC")
        .getRawMany();

      const idx = reports.findIndex((r: any) => Number(r.enterpriseId) === Number(enterpriseId));
      rank = idx >= 0 ? idx + 1 : undefined;
    }

    item.rank = rank;
  }

  return {
    enterpriseId: Number(enterpriseId),
    enterpriseName: enterprise.name,
    rankingType,
    energyType,
    months,
    trendData,
  };
};
