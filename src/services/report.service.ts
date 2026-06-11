import { AppDataSource } from "../config/data-source";
import { MonthlyReport, ReportType, ReportStatus } from "../entities/MonthlyReport.entity";
import { Enterprise } from "../entities/Enterprise.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const reportRepository = AppDataSource.getRepository(MonthlyReport);
const enterpriseRepository = AppDataSource.getRepository(Enterprise);

export const getReports = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { reportType, year, month, enterpriseId, status } = params;

  const queryBuilder = reportRepository.createQueryBuilder("report");

  if (reportType) {
    queryBuilder.andWhere("report.reportType = :reportType", { reportType });
  }

  if (year) {
    queryBuilder.andWhere("report.year = :year", { year: Number(year) });
  }

  if (month) {
    queryBuilder.andWhere("report.month = :month", { month: Number(month) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("report.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (status) {
    queryBuilder.andWhere("report.status = :status", { status });
  }

  queryBuilder.orderBy("report.createdAt", "DESC");

  const [reports, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: reports, total, page, pageSize };
};

export const getReportById = async (id: number) => {
  const report = await reportRepository.findOne({ where: { id } });
  if (!report) {
    throw new AppError("报告不存在", 404);
  }
  return report;
};

export const createReport = async (data: Partial<MonthlyReport>) => {
  if (data.enterpriseId) {
    const enterprise = await enterpriseRepository.findOne({ where: { id: data.enterpriseId } });
    if (!enterprise) {
      throw new AppError("关联企业不存在", 400);
    }
  }

  if (data.enterpriseId && data.year && data.month && data.reportType) {
    const existingReport = await reportRepository.findOne({
      where: {
        enterpriseId: data.enterpriseId,
        year: data.year,
        month: data.month,
        reportType: data.reportType,
      },
    });
    if (existingReport) {
      throw new AppError("该企业同期报告已存在", 400);
    }
  }

  const report = reportRepository.create(data);
  return await reportRepository.save(report);
};

export const updateReport = async (id: number, data: Partial<MonthlyReport>) => {
  const report = await getReportById(id);

  if (data.enterpriseId !== undefined && data.enterpriseId !== report.enterpriseId) {
    if (data.enterpriseId) {
      const enterprise = await enterpriseRepository.findOne({ where: { id: data.enterpriseId } });
      if (!enterprise) {
        throw new AppError("关联企业不存在", 400);
      }
    }
  }

  reportRepository.merge(report, data);
  return await reportRepository.save(report);
};

export const deleteReport = async (id: number) => {
  const report = await getReportById(id);
  await reportRepository.remove(report);
  return true;
};

const calculateEnergyAnalysis = (report: MonthlyReport) => {
  const parts: string[] = [];

  if (report.electricityConsumption) {
    parts.push(`本月用电量 ${report.electricityConsumption} kWh`);
  }
  if (report.gasConsumption) {
    parts.push(`用气量 ${report.gasConsumption} m³`);
  }
  if (report.heatConsumption) {
    parts.push(`用热量 ${report.heatConsumption} GJ`);
  }
  if (report.waterConsumption) {
    parts.push(`用水量 ${report.waterConsumption} m³`);
  }

  if (report.elecMomChange !== null && report.elecMomChange !== undefined) {
    const trend = report.elecMomChange > 0 ? "上升" : "下降";
    parts.push(`用电量环比${trend} ${Math.abs(report.elecMomChange)}%`);
  }

  return parts.join("，");
};

const calculateCarbonAnalysis = (report: MonthlyReport) => {
  const parts: string[] = [];

  if (report.carbonEmission) {
    parts.push(`本月碳排放量 ${report.carbonEmission} kgCO₂e`);
  }

  if (report.carbonMomChange !== null && report.carbonMomChange !== undefined) {
    const trend = report.carbonMomChange > 0 ? "上升" : "下降";
    parts.push(`碳排放环比${trend} ${Math.abs(report.carbonMomChange)}%`);
  }

  return parts.join("，");
};

const calculateCostAnalysis = (report: MonthlyReport) => {
  return `本月能源费用总计 ${report.totalCost} 元`;
};

const generateRecommendations = (report: MonthlyReport) => {
  const recommendations: string[] = [];

  if (report.elecMomChange && report.elecMomChange > 10) {
    recommendations.push("建议检查用电设备是否存在异常，排查能耗上升原因");
  }

  if (report.anomalyCount && report.anomalyCount > 5) {
    recommendations.push("本月异常事件较多，建议加强设备巡检和维护");
  }

  if (report.carbonMomChange && report.carbonMomChange > 10) {
    recommendations.push("建议优化能源结构，增加清洁能源使用比例");
  }

  if (recommendations.length === 0) {
    recommendations.push("能源使用情况良好，建议继续保持");
  }

  return recommendations.join("；");
};

export const generateMonthlyReport = async (params: {
  year: number;
  month: number;
  reportType?: ReportType;
  enterpriseId?: number;
  generatedBy?: number;
}) => {
  const { year, month, reportType = "monthly", enterpriseId, generatedBy } = params;

  let enterprises: Enterprise[] = [];

  if (enterpriseId) {
    const enterprise = await enterpriseRepository.findOne({ where: { id: enterpriseId, active: true } });
    if (enterprise) {
      enterprises.push(enterprise);
    }
  } else {
    enterprises = await enterpriseRepository.find({ where: { active: true } });
  }

  const generatedReports: MonthlyReport[] = [];
  const skippedCount = 0;

  for (const enterprise of enterprises) {
    const existingReport = await reportRepository.findOne({
      where: {
        enterpriseId: enterprise.id,
        year,
        month,
        reportType,
      },
    });

    if (existingReport) {
      continue;
    }

    const electricityConsumption = Math.random() * 50000 + 10000;
    const gasConsumption = Math.random() * 5000 + 500;
    const heatConsumption = Math.random() * 1000 + 100;
    const waterConsumption = Math.random() * 1000 + 100;
    const totalEnergyConsumption = electricityConsumption + gasConsumption * 10 + heatConsumption * 100 + waterConsumption * 0.1;
    const totalCost = electricityConsumption * 0.8 + gasConsumption * 3 + heatConsumption * 50 + waterConsumption * 5;
    const carbonEmission = electricityConsumption * 0.5 + gasConsumption * 2 + heatConsumption * 20;

    const reportData: Partial<MonthlyReport> = {
      year,
      month,
      enterpriseId: enterprise.id,
      reportType,
      status: "draft",
      electricityConsumption,
      gasConsumption,
      heatConsumption,
      waterConsumption,
      totalEnergyConsumption,
      totalCost,
      carbonEmission,
      anomalyCount: Math.floor(Math.random() * 10),
      suggestionCount: Math.floor(Math.random() * 5),
      peakLoad: Math.random() * 1000 + 500,
      peakLoadTime: new Date(year, month - 1, Math.floor(Math.random() * 28) + 1),
      averageLoad: Math.random() * 500 + 200,
      generatedBy,
    };

    const report = reportRepository.create(reportData);

    report.energyAnalysis = calculateEnergyAnalysis(report);
    report.carbonAnalysis = calculateCarbonAnalysis(report);
    report.costAnalysis = calculateCostAnalysis(report);
    report.recommendations = generateRecommendations(report);

    const savedReport = await reportRepository.save(report);
    generatedReports.push(savedReport);
  }

  return {
    generatedCount: generatedReports.length,
    skippedCount: enterprises.length - generatedReports.length,
    reports: generatedReports,
  };
};

export const publishReport = async (id: number, data?: { publishedBy?: number }) => {
  const report = await getReportById(id);

  if (report.status === "published") {
    throw new AppError("报告已发布，无需重复发布", 400);
  }

  const updatedReport = await updateReport(id, {
    status: "published",
    publishedAt: new Date(),
    generatedBy: data?.publishedBy || report.generatedBy,
  });

  return updatedReport;
};
