import { AppDataSource } from "../config/data-source";
import { Device, DeviceStatusLog, DeviceStatus } from "../entities/Device.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const deviceRepository = AppDataSource.getRepository(Device);
const deviceStatusLogRepository = AppDataSource.getRepository(DeviceStatusLog);

export const getDevices = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { deviceType, status, buildingId, enterpriseId, keyword, active } = params;

  const queryBuilder = deviceRepository.createQueryBuilder("device");

  if (deviceType) {
    queryBuilder.andWhere("device.deviceType = :deviceType", { deviceType });
  }

  if (status) {
    queryBuilder.andWhere("device.status = :status", { status });
  }

  if (buildingId) {
    queryBuilder.andWhere("device.buildingId = :buildingId", { buildingId: Number(buildingId) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("device.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (keyword) {
    queryBuilder.andWhere(
      "(device.name LIKE :keyword OR device.deviceCode LIKE :keyword)",
      { keyword: `%${keyword}%` }
    );
  }

  if (active !== undefined) {
    queryBuilder.andWhere("device.active = :active", { active: active === "true" || active === true });
  }

  queryBuilder.orderBy("device.createdAt", "DESC");

  const [devices, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: devices, total, page, pageSize };
};

export const getDeviceById = async (id: number) => {
  const device = await deviceRepository.findOne({ where: { id } });
  if (!device) {
    throw new AppError("设备不存在", 404);
  }
  return device;
};

export const createDevice = async (data: Partial<Device>) => {
  const existingDevice = await deviceRepository.findOne({
    where: { deviceCode: data.deviceCode },
  });

  if (existingDevice) {
    throw new AppError("设备编号已存在", 400);
  }

  const device = deviceRepository.create(data);
  return await deviceRepository.save(device);
};

export const updateDevice = async (id: number, data: Partial<Device>) => {
  const device = await getDeviceById(id);

  if (data.deviceCode && data.deviceCode !== device.deviceCode) {
    const existingDevice = await deviceRepository.findOne({
      where: { deviceCode: data.deviceCode },
    });
    if (existingDevice) {
      throw new AppError("设备编号已存在", 400);
    }
  }

  deviceRepository.merge(device, data);
  return await deviceRepository.save(device);
};

export const deleteDevice = async (id: number) => {
  const device = await getDeviceById(id);
  await deviceRepository.remove(device);
  return true;
};

export const startDevice = async (id: number, operatorId?: number, reason?: string) => {
  const device = await getDeviceById(id);

  if (device.status === "running") {
    throw new AppError("设备已处于运行状态", 400);
  }

  const previousStatus = device.status;
  const changeTime = new Date();

  device.status = "running";
  device.lastStatusChange = changeTime;

  const statusLog = deviceStatusLogRepository.create({
    deviceId: id,
    previousStatus,
    newStatus: "running" as DeviceStatus,
    changeTime,
    operatorId,
    reason,
  });

  await deviceRepository.save(device);
  await deviceStatusLogRepository.save(statusLog);

  return { device, statusLog };
};

export const stopDevice = async (id: number, operatorId?: number, reason?: string) => {
  const device = await getDeviceById(id);

  if (device.status === "stopped") {
    throw new AppError("设备已处于停止状态", 400);
  }

  const previousStatus = device.status;
  const changeTime = new Date();

  let runDuration = 0;
  let energyConsumption = 0;

  if (device.lastStatusChange) {
    runDuration = (changeTime.getTime() - new Date(device.lastStatusChange).getTime()) / (1000 * 60 * 60);
    if (device.ratedPower) {
      energyConsumption = device.ratedPower * runDuration;
    }
  }

  device.status = "stopped";
  device.lastStatusChange = changeTime;
  device.totalRunHours = Number(device.totalRunHours) + runDuration;

  const statusLog = deviceStatusLogRepository.create({
    deviceId: id,
    previousStatus,
    newStatus: "stopped" as DeviceStatus,
    changeTime,
    runDuration,
    energyConsumption,
    operatorId,
    reason,
  });

  await deviceRepository.save(device);
  await deviceStatusLogRepository.save(statusLog);

  return { device, statusLog };
};

export const getDeviceStatusLogs = async (deviceId: number, params: any) => {
  const device = await getDeviceById(deviceId);
  const { page, pageSize, skip } = getPaginationParams(params);

  const [logs, total] = await deviceStatusLogRepository.findAndCount({
    where: { deviceId },
    order: { changeTime: "DESC" },
    skip,
    take: pageSize,
  });

  return { list: logs, total, page, pageSize, device };
};

export const getDeviceStats = async () => {
  const totalDevices = await deviceRepository.count();
  const activeDevices = await deviceRepository.count({ where: { active: true } });
  const runningDevices = await deviceRepository.count({ where: { status: "running" } });
  const stoppedDevices = await deviceRepository.count({ where: { status: "stopped" } });
  const faultDevices = await deviceRepository.count({ where: { status: "fault" } });

  const typeStats = await deviceRepository
    .createQueryBuilder("device")
    .select("device.deviceType", "deviceType")
    .addSelect("COUNT(*)", "count")
    .groupBy("device.deviceType")
    .getRawMany();

  const totalRunHoursResult = await deviceRepository
    .createQueryBuilder("device")
    .select("SUM(device.totalRunHours)", "totalRunHours")
    .getRawOne();

  return {
    totalDevices,
    activeDevices,
    inactiveDevices: totalDevices - activeDevices,
    runningDevices,
    stoppedDevices,
    faultDevices,
    standbyDevices: activeDevices - runningDevices - stoppedDevices - faultDevices,
    typeStats: typeStats.map((item: any) => ({
      deviceType: item.deviceType,
      count: parseInt(item.count),
    })),
    totalRunHours: parseFloat(totalRunHoursResult.totalRunHours) || 0,
  };
};

export const getRunningDevices = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { buildingId, enterpriseId, deviceType } = params;

  const queryBuilder = deviceRepository.createQueryBuilder("device");
  queryBuilder.where("device.status = :status", { status: "running" });

  if (buildingId) {
    queryBuilder.andWhere("device.buildingId = :buildingId", { buildingId: Number(buildingId) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("device.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (deviceType) {
    queryBuilder.andWhere("device.deviceType = :deviceType", { deviceType });
  }

  queryBuilder.orderBy("device.lastStatusChange", "DESC");

  const [devices, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: devices, total, page, pageSize };
};
