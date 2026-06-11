import { AppDataSource } from "../config/data-source";
import { Building, BuildingZone } from "../entities/Building.entity";
import { Enterprise } from "../entities/Enterprise.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const buildingRepository = AppDataSource.getRepository(Building);
const enterpriseRepository = AppDataSource.getRepository(Enterprise);

export const getBuildings = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { zone, keyword, active } = params;

  const queryBuilder = buildingRepository.createQueryBuilder("building");

  if (zone) {
    queryBuilder.andWhere("building.zone = :zone", { zone });
  }

  if (keyword) {
    queryBuilder.andWhere(
      "(building.name LIKE :keyword OR building.buildingCode LIKE :keyword OR building.address LIKE :keyword)",
      { keyword: `%${keyword}%` }
    );
  }

  if (active !== undefined) {
    queryBuilder.andWhere("building.active = :active", { active: active === "true" || active === true });
  }

  queryBuilder.orderBy("building.createdAt", "DESC");

  const [buildings, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: buildings, total, page, pageSize };
};

export const getBuildingById = async (id: number) => {
  const building = await buildingRepository.findOne({ where: { id } });
  if (!building) {
    throw new AppError("楼栋不存在", 404);
  }
  return building;
};

export const createBuilding = async (data: Partial<Building>) => {
  const existingBuilding = await buildingRepository.findOne({
    where: { buildingCode: data.buildingCode },
  });

  if (existingBuilding) {
    throw new AppError("楼栋编号已存在", 400);
  }

  const building = buildingRepository.create(data);
  return await buildingRepository.save(building);
};

export const updateBuilding = async (id: number, data: Partial<Building>) => {
  const building = await getBuildingById(id);

  if (data.buildingCode && data.buildingCode !== building.buildingCode) {
    const existingBuilding = await buildingRepository.findOne({
      where: { buildingCode: data.buildingCode },
    });
    if (existingBuilding) {
      throw new AppError("楼栋编号已存在", 400);
    }
  }

  buildingRepository.merge(building, data);
  return await buildingRepository.save(building);
};

export const deleteBuilding = async (id: number) => {
  const building = await getBuildingById(id);

  const enterpriseCount = await enterpriseRepository.count({
    where: { buildingId: id, active: true },
  });

  if (enterpriseCount > 0) {
    throw new AppError("该楼栋下存在活跃企业，无法删除", 400);
  }

  await buildingRepository.remove(building);
  return true;
};

export const getEnterprisesByBuilding = async (buildingId: number, params: any) => {
  const building = await getBuildingById(buildingId);
  const { page, pageSize, skip } = getPaginationParams(params);
  const { active } = params;

  const queryBuilder = enterpriseRepository.createQueryBuilder("enterprise");
  queryBuilder.where("enterprise.buildingId = :buildingId", { buildingId });

  if (active !== undefined) {
    queryBuilder.andWhere("enterprise.active = :active", { active: active === "true" || active === true });
  }

  queryBuilder.orderBy("enterprise.createdAt", "DESC");

  const [enterprises, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: enterprises, total, page, pageSize, building };
};

export const getBuildingStats = async () => {
  const totalBuildings = await buildingRepository.count();
  const activeBuildings = await buildingRepository.count({ where: { active: true } });

  const zoneStats = await buildingRepository
    .createQueryBuilder("building")
    .select("building.zone", "zone")
    .addSelect("COUNT(*)", "count")
    .groupBy("building.zone")
    .getRawMany();

  const totalAreaResult = await buildingRepository
    .createQueryBuilder("building")
    .select("SUM(building.totalArea)", "totalArea")
    .getRawOne();

  const totalEnterprises = await enterpriseRepository.count();
  const activeEnterprises = await enterpriseRepository.count({ where: { active: true } });

  return {
    totalBuildings,
    activeBuildings,
    inactiveBuildings: totalBuildings - activeBuildings,
    totalArea: parseFloat(totalAreaResult.totalArea) || 0,
    zoneStats: zoneStats.map((item: any) => ({
      zone: item.zone as BuildingZone,
      count: parseInt(item.count),
    })),
    totalEnterprises,
    activeEnterprises,
  };
};
