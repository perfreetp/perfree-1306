import { AppDataSource } from "../config/data-source";
import { Enterprise, EnterpriseType, EnterpriseScale } from "../entities/Enterprise.entity";
import { Building } from "../entities/Building.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const enterpriseRepository = AppDataSource.getRepository(Enterprise);
const buildingRepository = AppDataSource.getRepository(Building);

export const getEnterprises = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { buildingId, industryType, keyword, active } = params;

  const queryBuilder = enterpriseRepository.createQueryBuilder("enterprise");

  if (buildingId) {
    queryBuilder.andWhere("enterprise.buildingId = :buildingId", { buildingId: Number(buildingId) });
  }

  if (industryType) {
    queryBuilder.andWhere("enterprise.industryType = :industryType", { industryType });
  }

  if (keyword) {
    queryBuilder.andWhere(
      "(enterprise.name LIKE :keyword OR enterprise.enterpriseCode LIKE :keyword OR enterprise.contactPerson LIKE :keyword)",
      { keyword: `%${keyword}%` }
    );
  }

  if (active !== undefined) {
    queryBuilder.andWhere("enterprise.active = :active", { active: active === "true" || active === true });
  }

  queryBuilder.orderBy("enterprise.createdAt", "DESC");

  const [enterprises, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: enterprises, total, page, pageSize };
};

export const getEnterpriseById = async (id: number) => {
  const enterprise = await enterpriseRepository.findOne({ where: { id } });
  if (!enterprise) {
    throw new AppError("企业不存在", 404);
  }
  return enterprise;
};

export const createEnterprise = async (data: Partial<Enterprise>) => {
  const existingEnterprise = await enterpriseRepository.findOne({
    where: { enterpriseCode: data.enterpriseCode },
  });

  if (existingEnterprise) {
    throw new AppError("企业编号已存在", 400);
  }

  if (data.buildingId) {
    const building = await buildingRepository.findOne({ where: { id: data.buildingId } });
    if (!building) {
      throw new AppError("关联楼栋不存在", 400);
    }
  }

  const enterprise = enterpriseRepository.create(data);
  return await enterpriseRepository.save(enterprise);
};

export const updateEnterprise = async (id: number, data: Partial<Enterprise>) => {
  const enterprise = await getEnterpriseById(id);

  if (data.enterpriseCode && data.enterpriseCode !== enterprise.enterpriseCode) {
    const existingEnterprise = await enterpriseRepository.findOne({
      where: { enterpriseCode: data.enterpriseCode },
    });
    if (existingEnterprise) {
      throw new AppError("企业编号已存在", 400);
    }
  }

  if (data.buildingId !== undefined && data.buildingId !== enterprise.buildingId) {
    const building = await buildingRepository.findOne({ where: { id: data.buildingId } });
    if (!building) {
      throw new AppError("关联楼栋不存在", 400);
    }
  }

  enterpriseRepository.merge(enterprise, data);
  return await enterpriseRepository.save(enterprise);
};

export const deleteEnterprise = async (id: number) => {
  const enterprise = await getEnterpriseById(id);
  await enterpriseRepository.remove(enterprise);
  return true;
};

export const getEnterpriseStats = async () => {
  const totalEnterprises = await enterpriseRepository.count();
  const activeEnterprises = await enterpriseRepository.count({ where: { active: true } });

  const industryStats = await enterpriseRepository
    .createQueryBuilder("enterprise")
    .select("enterprise.industryType", "industryType")
    .addSelect("COUNT(*)", "count")
    .groupBy("enterprise.industryType")
    .getRawMany();

  const scaleStats = await enterpriseRepository
    .createQueryBuilder("enterprise")
    .select("enterprise.scale", "scale")
    .addSelect("COUNT(*)", "count")
    .groupBy("enterprise.scale")
    .getRawMany();

  const totalAreaResult = await enterpriseRepository
    .createQueryBuilder("enterprise")
    .select("SUM(enterprise.area)", "totalArea")
    .getRawOne();

  const totalEmployeesResult = await enterpriseRepository
    .createQueryBuilder("enterprise")
    .select("SUM(enterprise.employeeCount)", "totalEmployees")
    .getRawOne();

  const buildingStats = await enterpriseRepository
    .createQueryBuilder("enterprise")
    .select("enterprise.buildingId", "buildingId")
    .addSelect("COUNT(*)", "count")
    .where("enterprise.buildingId IS NOT NULL")
    .groupBy("enterprise.buildingId")
    .getRawMany();

  return {
    totalEnterprises,
    activeEnterprises,
    inactiveEnterprises: totalEnterprises - activeEnterprises,
    totalArea: parseFloat(totalAreaResult.totalArea) || 0,
    totalEmployees: parseInt(totalEmployeesResult.totalEmployees) || 0,
    industryStats: industryStats.map((item: any) => ({
      industryType: item.industryType as EnterpriseType,
      count: parseInt(item.count),
    })),
    scaleStats: scaleStats.map((item: any) => ({
      scale: item.scale as EnterpriseScale,
      count: parseInt(item.count),
    })),
    buildingStats: buildingStats.map((item: any) => ({
      buildingId: parseInt(item.buildingId),
      count: parseInt(item.count),
    })),
  };
};
