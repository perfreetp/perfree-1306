import { AppDataSource } from "../config/data-source";
import { Tariff, TariffType, TariffPeriod } from "../entities/Tariff.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const tariffRepository = AppDataSource.getRepository(Tariff);

export interface CreateTariffInput {
  tariffType: TariffType;
  period: TariffPeriod;
  price: number;
  currency?: string;
  unit?: string;
  startTime: string;
  endTime: string;
  effectiveDate?: Date;
  expiryDate?: Date;
  active?: boolean;
}

export interface UpdateTariffInput extends Partial<CreateTariffInput> {}

export interface CalculateCostInput {
  tariffType: TariffType;
  consumption: number;
  date?: string;
}

export interface TimeSegment {
  startTime: string;
  endTime: string;
  consumption: number;
}

export interface CalculateDetailedCostInput {
  tariffType: TariffType;
  date?: string;
  segments: TimeSegment[];
}

export const createTariff = async (input: CreateTariffInput) => {
  const tariff = tariffRepository.create({
    ...input,
    currency: input.currency || "CNY",
    unit: input.unit || "kWh",
    active: input.active ?? true,
  });

  return await tariffRepository.save(tariff);
};

export const getTariffById = async (id: number) => {
  const tariff = await tariffRepository.findOne({ where: { id } });
  if (!tariff) {
    throw new AppError("电价不存在", 404);
  }
  return tariff;
};

export const listTariffs = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);

  const where: any = {};
  if (params.tariffType) where.tariffType = params.tariffType;
  if (params.period) where.period = params.period;
  if (params.active !== undefined) where.active = params.active === "true";

  const [tariffs, total] = await tariffRepository.findAndCount({
    where,
    skip,
    take: pageSize,
    order: { createdAt: "DESC" },
  });

  return { list: tariffs, total, page, pageSize };
};

export const updateTariff = async (id: number, input: UpdateTariffInput) => {
  const tariff = await getTariffById(id);
  tariffRepository.merge(tariff, input);
  return await tariffRepository.save(tariff);
};

export const deleteTariff = async (id: number) => {
  const tariff = await getTariffById(id);
  await tariffRepository.remove(tariff);
  return true;
};

const getActiveTariffs = async (tariffType: TariffType, date?: string) => {
  const where: any = { tariffType, active: true };

  const tariffs = await tariffRepository.find({
    where,
    order: { period: "ASC" },
  });

  if (date) {
    const targetDate = new Date(date);
    return tariffs.filter((t) => {
      if (t.effectiveDate && new Date(t.effectiveDate) > targetDate) return false;
      if (t.expiryDate && new Date(t.expiryDate) < targetDate) return false;
      return true;
    });
  }

  return tariffs;
};

export const calculateCost = async (input: CalculateCostInput) => {
  const tariffs = await getActiveTariffs(input.tariffType, input.date);

  if (tariffs.length === 0) {
    throw new AppError("未找到有效的电价配置", 404);
  }

  const flatTariff = tariffs.find((t) => t.period === "flat");
  const peakTariff = tariffs.find((t) => t.period === "peak");
  const valleyTariff = tariffs.find((t) => t.period === "valley");

  if (flatTariff) {
    const totalCost = Number(flatTariff.price) * input.consumption;
    return {
      totalConsumption: input.consumption,
      totalCost: Number(totalCost.toFixed(2)),
      currency: flatTariff.currency,
      unit: flatTariff.unit,
      breakdown: [
        {
          period: "flat",
          consumption: input.consumption,
          price: Number(flatTariff.price),
          cost: Number(totalCost.toFixed(2)),
        },
      ],
    };
  }

  const totalConsumption = input.consumption;
  const peakRatio = 0.4;
  const flatRatio = 0.3;
  const valleyRatio = 0.3;

  const peakConsumption = totalConsumption * peakRatio;
  const flatConsumption = totalConsumption * flatRatio;
  const valleyConsumption = totalConsumption * valleyRatio;

  const peakPrice = peakTariff ? Number(peakTariff.price) : 0;
  const valleyPrice = valleyTariff ? Number(valleyTariff.price) : peakPrice;

  const peakCost = peakConsumption * peakPrice;
  const flatCost = flatConsumption * peakPrice;
  const valleyCost = valleyConsumption * valleyPrice;

  const totalCost = peakCost + flatCost + valleyCost;

  return {
    totalConsumption: Number(totalConsumption.toFixed(4)),
    totalCost: Number(totalCost.toFixed(2)),
    currency: peakTariff?.currency || "CNY",
    unit: peakTariff?.unit || "kWh",
    breakdown: [
      {
        period: "peak",
        consumption: Number(peakConsumption.toFixed(4)),
        price: peakPrice,
        cost: Number(peakCost.toFixed(2)),
      },
      {
        period: "flat",
        consumption: Number(flatConsumption.toFixed(4)),
        price: peakPrice,
        cost: Number(flatCost.toFixed(2)),
      },
      {
        period: "valley",
        consumption: Number(valleyConsumption.toFixed(4)),
        price: valleyPrice,
        cost: Number(valleyCost.toFixed(2)),
      },
    ],
  };
};

export const calculateDetailedCost = async (input: CalculateDetailedCostInput) => {
  const tariffs = await getActiveTariffs(input.tariffType, input.date);

  if (tariffs.length === 0) {
    throw new AppError("未找到有效的电价配置", 404);
  }

  const flatTariff = tariffs.find((t) => t.period === "flat");
  const peakTariff = tariffs.find((t) => t.period === "peak");
  const valleyTariff = tariffs.find((t) => t.period === "valley");

  if (flatTariff) {
    const totalConsumption = input.segments.reduce((sum, s) => sum + s.consumption, 0);
    const totalCost = totalConsumption * Number(flatTariff.price);
    return {
      totalConsumption: Number(totalConsumption.toFixed(4)),
      totalCost: Number(totalCost.toFixed(2)),
      currency: flatTariff.currency,
      unit: flatTariff.unit,
      segments: input.segments.map((s) => ({
        ...s,
        price: Number(flatTariff.price),
        cost: Number((s.consumption * Number(flatTariff.price)).toFixed(2)),
      })),
    };
  }

  const getPeriodForTime = (time: string): TariffPeriod => {
    for (const tariff of tariffs) {
      if (isTimeInRange(time, tariff.startTime, tariff.endTime)) {
        return tariff.period;
      }
    }
    return "flat";
  };

  let totalConsumption = 0;
  let totalCost = 0;
  const detailedSegments = [];

  for (const segment of input.segments) {
    const period = getPeriodForTime(segment.startTime);
    let price = 0;

    if (period === "peak" && peakTariff) {
      price = Number(peakTariff.price);
    } else if (period === "valley" && valleyTariff) {
      price = Number(valleyTariff.price);
    } else if (peakTariff) {
      price = Number(peakTariff.price);
    }

    const cost = segment.consumption * price;
    totalConsumption += segment.consumption;
    totalCost += cost;

    detailedSegments.push({
      ...segment,
      period,
      price: Number(price.toFixed(4)),
      cost: Number(cost.toFixed(2)),
    });
  }

  return {
    totalConsumption: Number(totalConsumption.toFixed(4)),
    totalCost: Number(totalCost.toFixed(2)),
    currency: peakTariff?.currency || "CNY",
    unit: peakTariff?.unit || "kWh",
    segments: detailedSegments,
  };
};

const isTimeInRange = (time: string, start: string, end: string): boolean => {
  const timeMinutes = timeToMinutes(time);
  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);

  if (startMinutes <= endMinutes) {
    return timeMinutes >= startMinutes && timeMinutes < endMinutes;
  } else {
    return timeMinutes >= startMinutes || timeMinutes < endMinutes;
  }
};

const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};
