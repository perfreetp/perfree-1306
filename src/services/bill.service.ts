import { AppDataSource } from "../config/data-source";
import { Bill, BillItem, BillType, BillStatus } from "../entities/Bill.entity";
import { Enterprise } from "../entities/Enterprise.entity";
import { Meter } from "../entities/Meter.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const billRepository = AppDataSource.getRepository(Bill);
const billItemRepository = AppDataSource.getRepository(BillItem);
const enterpriseRepository = AppDataSource.getRepository(Enterprise);
const meterRepository = AppDataSource.getRepository(Meter);

const generateBillNo = () => {
  const now = new Date();
  const dateStr = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, "0") +
    now.getDate().toString().padStart(2, "0");
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `BILL${dateStr}${random}`;
};

export const getBills = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { billType, status, enterpriseId, year, month, keyword } = params;

  const queryBuilder = billRepository.createQueryBuilder("bill");

  if (billType) {
    queryBuilder.andWhere("bill.billType = :billType", { billType });
  }

  if (status) {
    queryBuilder.andWhere("bill.status = :status", { status });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("bill.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (year) {
    queryBuilder.andWhere("bill.year = :year", { year: Number(year) });
  }

  if (month) {
    queryBuilder.andWhere("bill.month = :month", { month: Number(month) });
  }

  if (keyword) {
    queryBuilder.andWhere("bill.billNo LIKE :keyword", { keyword: `%${keyword}%` });
  }

  queryBuilder.orderBy("bill.createdAt", "DESC");

  const [bills, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: bills, total, page, pageSize };
};

export const getBillById = async (id: number) => {
  const bill = await billRepository.findOne({ where: { id } });
  if (!bill) {
    throw new AppError("账单不存在", 404);
  }
  return bill;
};

export const getBillItems = async (billId: number) => {
  const bill = await getBillById(billId);
  const items = await billItemRepository.find({
    where: { billId: bill.id },
    order: { createdAt: "ASC" },
  });
  return items;
};

export const createBill = async (data: Partial<Bill> & { items?: Partial<BillItem>[] }) => {
  if (data.enterpriseId) {
    const enterprise = await enterpriseRepository.findOne({ where: { id: data.enterpriseId } });
    if (!enterprise) {
      throw new AppError("关联企业不存在", 400);
    }
  }

  const billNo = data.billNo || generateBillNo();

  const existingBill = await billRepository.findOne({ where: { billNo } });
  if (existingBill) {
    throw new AppError("账单编号已存在", 400);
  }

  const billData = { ...data, billNo };
  const bill = billRepository.create(billData);
  const savedBill = await billRepository.save(bill);

  if (data.items && data.items.length > 0) {
    const items = data.items.map((item: Partial<BillItem>) =>
      billItemRepository.create({ ...item, billId: savedBill.id })
    );
    await billItemRepository.save(items);
  }

  return savedBill;
};

export const updateBill = async (id: number, data: Partial<Bill>) => {
  const bill = await getBillById(id);

  if (data.billNo && data.billNo !== bill.billNo) {
    const existingBill = await billRepository.findOne({ where: { billNo: data.billNo } });
    if (existingBill) {
      throw new AppError("账单编号已存在", 400);
    }
  }

  if (data.enterpriseId !== undefined && data.enterpriseId !== bill.enterpriseId) {
    if (data.enterpriseId) {
      const enterprise = await enterpriseRepository.findOne({ where: { id: data.enterpriseId } });
      if (!enterprise) {
        throw new AppError("关联企业不存在", 400);
      }
    }
  }

  billRepository.merge(bill, data);
  return await billRepository.save(bill);
};

export const deleteBill = async (id: number) => {
  const bill = await getBillById(id);

  await billItemRepository.delete({ billId: id });
  await billRepository.remove(bill);
  return true;
};

export const generateMonthlyBills = async (params: {
  year: number;
  month: number;
  billType?: BillType;
  enterpriseIds?: number[];
}) => {
  const { year, month, billType = "electricity" } = params;

  let enterprisesQuery = enterpriseRepository.createQueryBuilder("enterprise")
    .where("enterprise.active = :active", { active: true });

  if (params.enterpriseIds && params.enterpriseIds.length > 0) {
    enterprisesQuery.andWhere("enterprise.id IN (:...ids)", { ids: params.enterpriseIds });
  }

  const enterprises = await enterprisesQuery.getMany();

  const generatedBills: Bill[] = [];

  for (const enterprise of enterprises) {
    const existingBill = await billRepository.findOne({
      where: {
        enterpriseId: enterprise.id,
        year,
        month,
        billType,
      },
    });

    if (existingBill) {
      continue;
    }

    const meters = await meterRepository.find({
      where: { enterpriseId: enterprise.id, energyType: billType === "electricity" ? "electricity" : billType === "gas" ? "gas" : billType === "heat" ? "heat" : "water" as any },
    });

    let totalConsumption = 0;
    const billItems: Partial<BillItem>[] = [];

    for (const meter of meters) {
      const consumption = Math.random() * 1000 + 500;
      const unitPrice = 0.8;
      const amount = consumption * unitPrice;

      totalConsumption += consumption;

      billItems.push({
        meterId: meter.id,
        itemName: `${meter.name} - ${billType}费用`,
        tariffPeriod: "flat",
        quantity: consumption,
        unit: "kWh",
        unitPrice,
        amount,
        description: `月度${billType}费用`,
      });
    }

    const totalAmount = billItems.reduce((sum, item) => sum + (item.amount || 0), 0);

    const bill = await createBill({
      billNo: generateBillNo(),
      billType,
      period: "monthly",
      year,
      month,
      enterpriseId: enterprise.id,
      totalConsumption,
      totalAmount,
      status: "unpaid",
      items: billItems,
    });

    generatedBills.push(bill);
  }

  return {
    generatedCount: generatedBills.length,
    skippedCount: enterprises.length - generatedBills.length,
    bills: generatedBills,
  };
};

export const payBill = async (id: number, data: { paidAmount: number; paidDate?: Date }) => {
  const bill = await getBillById(id);

  if (bill.status === "paid") {
    throw new AppError("账单已支付，无需重复支付", 400);
  }

  if (bill.status === "cancelled") {
    throw new AppError("账单已取消，无法支付", 400);
  }

  const newPaidAmount = (bill.paidAmount || 0) + data.paidAmount;

  let newStatus: BillStatus = bill.status;
  if (newPaidAmount >= bill.totalAmount) {
    newStatus = "paid";
  } else if (newPaidAmount > 0) {
    newStatus = "partial";
  }

  const updatedBill = await updateBill(id, {
    paidAmount: newPaidAmount,
    paidDate: data.paidDate || new Date(),
    status: newStatus,
  });

  return updatedBill;
};

export const getEnterpriseBills = async (enterpriseId: number, params: any) => {
  const enterprise = await enterpriseRepository.findOne({ where: { id: enterpriseId } });
  if (!enterprise) {
    throw new AppError("企业不存在", 404);
  }

  return await getBills({ ...params, enterpriseId });
};

export const splitBill = async (params: {
  billId: number;
  splitType: "area" | "proportion" | "custom";
  proportions?: { enterpriseId: number; proportion: number }[];
}) => {
  const { billId, splitType, proportions } = params;

  const sourceBill = await getBillById(billId);
  const items = await getBillItems(billId);

  if (!sourceBill.buildingId && splitType === "area") {
    throw new AppError("按面积分摊需要账单关联楼栋", 400);
  }

  let targetEnterprises: { enterpriseId: number; proportion: number }[] = [];

  if (splitType === "custom" && proportions) {
    const totalProportion = proportions.reduce((sum, p) => sum + p.proportion, 0);
    if (Math.abs(totalProportion - 100) > 0.01) {
      throw new AppError("自定义分摊比例总和必须为100%", 400);
    }
    targetEnterprises = proportions;
  } else {
    const enterprisesInBuilding = await enterpriseRepository.find({
      where: { ...(sourceBill.buildingId ? { buildingId: sourceBill.buildingId } : {}) },
    });

    if (enterprisesInBuilding.length === 0) {
      throw new AppError("未找到可分摊的企业", 400);
    }

    if (splitType === "area") {
      const totalArea = enterprisesInBuilding.reduce((sum, e) => sum + (e.area || 0), 0);
      if (totalArea === 0) {
        throw new AppError("企业总面积为0，无法按面积分摊", 400);
      }
      targetEnterprises = enterprisesInBuilding.map(e => ({
        enterpriseId: e.id,
        proportion: ((e.area || 0) / totalArea) * 100,
      }));
    } else {
      const count = enterprisesInBuilding.length;
      targetEnterprises = enterprisesInBuilding.map(e => ({
        enterpriseId: e.id,
        proportion: 100 / count,
      }));
    }
  }

  const splitBills: Bill[] = [];

  for (const target of targetEnterprises) {
    const ratio = target.proportion / 100;

    const splitItems = items.map(item => ({
      ...item,
      id: undefined,
      quantity: (item.quantity || 0) * ratio,
      amount: (item.amount || 0) * ratio,
    }));

    const splitBillData: Partial<Bill> & { items?: Partial<BillItem>[] } = {
      billNo: generateBillNo(),
      billType: sourceBill.billType,
      period: sourceBill.period,
      year: sourceBill.year,
      month: sourceBill.month,
      enterpriseId: target.enterpriseId,
      buildingId: sourceBill.buildingId,
      startDate: sourceBill.startDate,
      endDate: sourceBill.endDate,
      dueDate: sourceBill.dueDate,
      status: "unpaid",
      peakConsumption: (sourceBill.peakConsumption || 0) * ratio,
      flatConsumption: (sourceBill.flatConsumption || 0) * ratio,
      valleyConsumption: (sourceBill.valleyConsumption || 0) * ratio,
      totalConsumption: (sourceBill.totalConsumption || 0) * ratio,
      unit: sourceBill.unit,
      peakAmount: (sourceBill.peakAmount || 0) * ratio,
      flatAmount: (sourceBill.flatAmount || 0) * ratio,
      valleyAmount: (sourceBill.valleyAmount || 0) * ratio,
      basicFee: (sourceBill.basicFee || 0) * ratio,
      demandFee: (sourceBill.demandFee || 0) * ratio,
      adjustmentFee: (sourceBill.adjustmentFee || 0) * ratio,
      totalAmount: (sourceBill.totalAmount || 0) * ratio,
      paidAmount: 0,
      carbonFee: (sourceBill.carbonFee || 0) * ratio,
      currency: sourceBill.currency,
      remarks: `分摊自账单 ${sourceBill.billNo}，分摊比例 ${target.proportion.toFixed(2)}%`,
      items: splitItems,
    };

    const splitBill = await createBill(splitBillData);
    splitBills.push(splitBill);
  }

  return {
    sourceBillId: billId,
    splitCount: splitBills.length,
    splitBills,
    splitType,
  };
};
