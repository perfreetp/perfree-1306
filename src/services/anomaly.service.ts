import { AppDataSource } from "../config/data-source";
import { EnergyAnomaly, AnomalyType, AnomalySeverity, AnomalyStatus } from "../entities/EnergyAnomaly.entity";
import { EnergyData } from "../entities/EnergyData.entity";
import { AppError } from "../middleware/errorHandler";

const anomalyRepository = AppDataSource.getRepository(EnergyAnomaly);
const energyDataRepository = AppDataSource.getRepository(EnergyData);

export interface AnomalyQueryParams {
  anomalyType?: string;
  severity?: string;
  status?: string;
  enterpriseId?: string;
  buildingId?: string;
  meterId?: string;
  startTime?: string;
  endTime?: string;
  page?: string;
  pageSize?: string;
}

export interface CreateAnomalyInput {
  anomalyType: AnomalyType;
  severity?: AnomalySeverity;
  status?: AnomalyStatus;
  meterId?: number;
  buildingId?: number;
  enterpriseId?: number;
  detectedAt?: Date;
  expectedValue?: number;
  actualValue?: number;
  deviationPercent?: number;
  description?: string;
  analysis?: string;
  suggestion?: string;
}

export interface UpdateAnomalyInput {
  status?: AnomalyStatus;
  severity?: AnomalySeverity;
  handledBy?: number;
  handlingNotes?: string;
  analysis?: string;
  suggestion?: string;
  resolvedAt?: Date;
}

export interface DetectAnomalyParams {
  enterpriseId?: string;
  buildingId?: string;
  meterId?: string;
  startTime?: string;
  endTime?: string;
  detectionTypes?: string[];
}

const getPaginationParams = (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || parseInt(process.env.PAGE_SIZE || "20");
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
};

export const getAnomalyList = async (params: AnomalyQueryParams) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const queryBuilder = anomalyRepository.createQueryBuilder("anomaly");

  if (params.anomalyType) {
    queryBuilder.andWhere("anomaly.anomalyType = :anomalyType", { anomalyType: params.anomalyType });
  }

  if (params.severity) {
    queryBuilder.andWhere("anomaly.severity = :severity", { severity: params.severity });
  }

  if (params.status) {
    queryBuilder.andWhere("anomaly.status = :status", { status: params.status });
  }

  if (params.enterpriseId) {
    queryBuilder.andWhere("anomaly.enterpriseId = :enterpriseId", { enterpriseId: parseInt(params.enterpriseId) });
  }

  if (params.buildingId) {
    queryBuilder.andWhere("anomaly.buildingId = :buildingId", { buildingId: parseInt(params.buildingId) });
  }

  if (params.meterId) {
    queryBuilder.andWhere("anomaly.meterId = :meterId", { meterId: parseInt(params.meterId) });
  }

  if (params.startTime) {
    queryBuilder.andWhere("anomaly.detectedAt >= :startTime", { startTime: params.startTime });
  }

  if (params.endTime) {
    queryBuilder.andWhere("anomaly.detectedAt <= :endTime", { endTime: params.endTime });
  }

  queryBuilder.orderBy("anomaly.detectedAt", "DESC");

  const [list, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list, total, page, pageSize };
};

export const getAnomalyById = async (id: number) => {
  const anomaly = await anomalyRepository.findOne({ where: { id } });
  if (!anomaly) {
    throw new AppError("异常记录不存在", 404);
  }
  return anomaly;
};

export const createAnomaly = async (input: CreateAnomalyInput) => {
  const anomaly = anomalyRepository.create({
    anomalyType: input.anomalyType,
    severity: input.severity || "medium",
    status: input.status || "detected",
    meterId: input.meterId,
    buildingId: input.buildingId,
    enterpriseId: input.enterpriseId,
    detectedAt: input.detectedAt || new Date(),
    expectedValue: input.expectedValue,
    actualValue: input.actualValue,
    deviationPercent: input.deviationPercent,
    description: input.description,
    analysis: input.analysis,
    suggestion: input.suggestion,
  });

  return await anomalyRepository.save(anomaly);
};

export const updateAnomaly = async (id: number, input: UpdateAnomalyInput) => {
  const anomaly = await getAnomalyById(id);

  if (input.status) {
    anomaly.status = input.status;
    if (input.status === "resolved" && !anomaly.resolvedAt) {
      anomaly.resolvedAt = new Date();
    }
  }

  if (input.severity) {
    anomaly.severity = input.severity;
  }

  if (input.handledBy !== undefined) {
    anomaly.handledBy = input.handledBy;
  }

  if (input.handlingNotes !== undefined) {
    anomaly.handlingNotes = input.handlingNotes;
  }

  if (input.analysis !== undefined) {
    anomaly.analysis = input.analysis;
  }

  if (input.suggestion !== undefined) {
    anomaly.suggestion = input.suggestion;
  }

  if (input.resolvedAt) {
    anomaly.resolvedAt = input.resolvedAt;
  }

  return await anomalyRepository.save(anomaly);
};

export const deleteAnomaly = async (id: number) => {
  const anomaly = await getAnomalyById(id);
  await anomalyRepository.remove(anomaly);
  return true;
};

export const getAnomalyStatsSummary = async (params: { enterpriseId?: string; buildingId?: string; startTime?: string; endTime?: string }) => {
  const { enterpriseId, buildingId, startTime, endTime } = params;

  const baseQuery = anomalyRepository.createQueryBuilder("anomaly");

  if (enterpriseId) {
    baseQuery.andWhere("anomaly.enterpriseId = :enterpriseId", { enterpriseId: parseInt(enterpriseId) });
  }

  if (buildingId) {
    baseQuery.andWhere("anomaly.buildingId = :buildingId", { buildingId: parseInt(buildingId) });
  }

  if (startTime) {
    baseQuery.andWhere("anomaly.detectedAt >= :startTime", { startTime });
  }

  if (endTime) {
    baseQuery.andWhere("anomaly.detectedAt <= :endTime", { endTime });
  }

  const totalCount = await baseQuery.getCount();

  const statusQuery = baseQuery.clone();
  statusQuery.select("anomaly.status", "status").addSelect("COUNT(*)", "count").groupBy("anomaly.status");
  const statusStats = await statusQuery.getRawMany();

  const severityQuery = baseQuery.clone();
  severityQuery.select("anomaly.severity", "severity").addSelect("COUNT(*)", "count").groupBy("anomaly.severity");
  const severityStats = await severityQuery.getRawMany();

  const typeQuery = baseQuery.clone();
  typeQuery.select("anomaly.anomalyType", "anomalyType").addSelect("COUNT(*)", "count").groupBy("anomaly.anomalyType").orderBy("count", "DESC").limit(5);
  const typeStats = await typeQuery.getRawMany();

  const unresolvedQuery = baseQuery.clone();
  unresolvedQuery.andWhere("anomaly.status IN (:...statuses)", { statuses: ["detected", "acknowledged", "processing"] });
  const unresolvedCount = await unresolvedQuery.getCount();

  const criticalQuery = baseQuery.clone();
  criticalQuery.andWhere("anomaly.severity = :severity", { severity: "critical" });
  const criticalCount = await criticalQuery.getCount();

  const statusMap: Record<string, number> = {};
  statusStats.forEach((item: any) => {
    statusMap[item.status] = parseInt(item.count);
  });

  const severityMap: Record<string, number> = {};
  severityStats.forEach((item: any) => {
    severityMap[item.severity] = parseInt(item.count);
  });

  return {
    total: totalCount,
    unresolved: unresolvedCount,
    critical: criticalCount,
    byStatus: statusMap,
    bySeverity: severityMap,
    topTypes: typeStats.map((item: any) => ({
      type: item.anomalyType,
      count: parseInt(item.count),
    })),
  };
};

export const detectAnomalies = async (params: DetectAnomalyParams) => {
  const { enterpriseId, buildingId, meterId, startTime, endTime, detectionTypes } = params;

  const now = new Date();
  const actualEndTime = endTime ? new Date(endTime) : now;
  const actualStartTime = startTime ? new Date(startTime) : new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const energyQuery = energyDataRepository.createQueryBuilder("energyData");
  energyQuery.where("energyData.timestamp >= :startTime", { startTime: actualStartTime });
  energyQuery.andWhere("energyData.timestamp <= :endTime", { endTime: actualEndTime });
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

  energyQuery.orderBy("energyData.meterId, energyData.timestamp", "ASC");

  const energyDataList = await energyQuery.getMany();

  const detectedAnomalies: EnergyAnomaly[] = [];
  const meterDataMap = new Map<number, typeof energyDataList>();

  for (const data of energyDataList) {
    if (!meterDataMap.has(data.meterId!)) {
      meterDataMap.set(data.meterId!, []);
    }
    meterDataMap.get(data.meterId!)!.push(data);
  }

  const enabledTypes = detectionTypes || ["over_consumption", "abnormal_pattern", "voltage_abnormal", "power_factor_low"];

  for (const [meterId, meterData] of meterDataMap) {
    if (meterData.length < 2) continue;

    const consumptions = meterData.map((d) => d.consumption || 0);
    const avgConsumption = consumptions.reduce((a, b) => a + b, 0) / consumptions.length;
    const stdDev = Math.sqrt(consumptions.reduce((sum, val) => sum + Math.pow(val - avgConsumption, 2), 0) / consumptions.length);

    const voltages = meterData.filter((d) => d.voltage).map((d) => d.voltage!);
    const avgVoltage = voltages.length > 0 ? voltages.reduce((a, b) => a + b, 0) / voltages.length : 0;

    const powerFactors = meterData.filter((d) => d.powerFactor).map((d) => d.powerFactor!);
    const avgPowerFactor = powerFactors.length > 0 ? powerFactors.reduce((a, b) => a + b, 0) / powerFactors.length : 0;

    const sampleEnterpriseId = meterData[0].enterpriseId;
    const sampleBuildingId = meterData[0].buildingId;

    if (enabledTypes.includes("over_consumption")) {
      for (const data of meterData) {
        if (avgConsumption > 0 && (data.consumption || 0) > avgConsumption + 2 * stdDev) {
          const deviation = ((data.consumption! - avgConsumption) / avgConsumption) * 100;
          const severity: AnomalySeverity = deviation > 100 ? "critical" : deviation > 50 ? "high" : deviation > 20 ? "medium" : "low";

          const anomaly = anomalyRepository.create({
            anomalyType: "over_consumption",
            severity,
            status: "detected",
            meterId: meterId,
            buildingId: sampleBuildingId,
            enterpriseId: sampleEnterpriseId,
            detectedAt: data.timestamp,
            expectedValue: parseFloat(avgConsumption.toFixed(4)),
            actualValue: data.consumption,
            deviationPercent: parseFloat(deviation.toFixed(2)),
            description: `用电量异常偏高，超出平均值 ${deviation.toFixed(2)}%`,
            analysis: `该时段用电量显著高于历史平均水平，可能存在设备异常运行或新增负载。`,
            suggestion: "请检查该时段运行的设备，确认是否有异常耗电设备，并评估用电合理性。",
          });
          detectedAnomalies.push(anomaly);
        }
      }
    }

    if (enabledTypes.includes("abnormal_pattern") && meterData.length >= 24) {
      const zeroConsumptionHours = consumptions.filter((c) => c === 0).length;
      if (zeroConsumptionHours > 12 && avgConsumption > 0) {
        const anomaly = anomalyRepository.create({
          anomalyType: "abnormal_pattern",
          severity: "medium",
          status: "detected",
          meterId: meterId,
          buildingId: sampleBuildingId,
          enterpriseId: sampleEnterpriseId,
          detectedAt: actualStartTime,
          expectedValue: parseFloat(avgConsumption.toFixed(4)),
          actualValue: 0,
          deviationPercent: 100,
          description: "用电模式异常，存在长时间零用电时段",
          analysis: "该表计在统计周期内有超过半数时间用电量为零，与正常用电模式不符。",
          suggestion: "请检查表计是否正常工作，确认是否存在停电或表计故障。",
        });
        detectedAnomalies.push(anomaly);
      }
    }

    if (enabledTypes.includes("voltage_abnormal") && voltages.length > 0) {
      const ratedVoltage = 220;
      const voltageDeviation = Math.abs(avgVoltage - ratedVoltage) / ratedVoltage;
      if (voltageDeviation > 0.1) {
        const severity: AnomalySeverity = voltageDeviation > 0.2 ? "critical" : voltageDeviation > 0.15 ? "high" : "medium";
        const anomaly = anomalyRepository.create({
          anomalyType: "voltage_abnormal",
          severity,
          status: "detected",
          meterId: meterId,
          buildingId: sampleBuildingId,
          enterpriseId: sampleEnterpriseId,
          detectedAt: actualStartTime,
          expectedValue: ratedVoltage,
          actualValue: parseFloat(avgVoltage.toFixed(2)),
          deviationPercent: parseFloat((voltageDeviation * 100).toFixed(2)),
          description: `电压异常，平均电压 ${avgVoltage.toFixed(2)}V，偏离额定值 ${(voltageDeviation * 100).toFixed(2)}%`,
          analysis: "电压偏离额定值超过允许范围，可能影响设备正常运行。",
          suggestion: "请检查供电系统，确认电压异常原因，必要时联系供电部门。",
        });
        detectedAnomalies.push(anomaly);
      }
    }

    if (enabledTypes.includes("power_factor_low") && powerFactors.length > 0) {
      if (avgPowerFactor > 0 && avgPowerFactor < 0.85) {
        const severity: AnomalySeverity = avgPowerFactor < 0.7 ? "high" : avgPowerFactor < 0.8 ? "medium" : "low";
        const anomaly = anomalyRepository.create({
          anomalyType: "power_factor_low",
          severity,
          status: "detected",
          meterId: meterId,
          buildingId: sampleBuildingId,
          enterpriseId: sampleEnterpriseId,
          detectedAt: actualStartTime,
          expectedValue: 0.9,
          actualValue: parseFloat(avgPowerFactor.toFixed(4)),
          deviationPercent: parseFloat(((0.9 - avgPowerFactor) / 0.9 * 100).toFixed(2)),
          description: `功率因数偏低，平均功率因数 ${avgPowerFactor.toFixed(4)}`,
          analysis: "功率因数低于0.85，会增加线路损耗和电费支出。",
          suggestion: "建议加装无功补偿装置，优化用电设备配置，提高功率因数。",
        });
        detectedAnomalies.push(anomaly);
      }
    }
  }

  const savedAnomalies: EnergyAnomaly[] = [];
  for (const anomaly of detectedAnomalies) {
    const saved = await anomalyRepository.save(anomaly);
    savedAnomalies.push(saved);
  }

  return {
    detected: savedAnomalies.length,
    anomalies: savedAnomalies,
    timeRange: {
      start: actualStartTime,
      end: actualEndTime,
    },
  };
};
