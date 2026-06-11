import { AppDataSource } from "../config/data-source";
import { DemandResponseEvent, DRRegistration, DRStatus, DRRegistrationStatus } from "../entities/DemandResponse.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const eventRepository = AppDataSource.getRepository(DemandResponseEvent);
const registrationRepository = AppDataSource.getRepository(DRRegistration);

export const getEvents = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { eventType, status, keyword, active } = params;

  const queryBuilder = eventRepository.createQueryBuilder("event");

  if (eventType) {
    queryBuilder.andWhere("event.eventType = :eventType", { eventType });
  }

  if (status) {
    queryBuilder.andWhere("event.status = :status", { status });
  }

  if (keyword) {
    queryBuilder.andWhere(
      "(event.name LIKE :keyword OR event.eventCode LIKE :keyword)",
      { keyword: `%${keyword}%` }
    );
  }

  if (active !== undefined) {
    queryBuilder.andWhere("event.active = :active", { active: active === "true" || active === true });
  }

  queryBuilder.orderBy("event.createdAt", "DESC");

  const [events, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: events, total, page, pageSize };
};

export const getEventById = async (id: number) => {
  const event = await eventRepository.findOne({ where: { id } });
  if (!event) {
    throw new AppError("需求响应事件不存在", 404);
  }
  return event;
};

export const createEvent = async (data: Partial<DemandResponseEvent>) => {
  const existingEvent = await eventRepository.findOne({
    where: { eventCode: data.eventCode },
  });

  if (existingEvent) {
    throw new AppError("事件编号已存在", 400);
  }

  const event = eventRepository.create(data);
  return await eventRepository.save(event);
};

export const updateEvent = async (id: number, data: Partial<DemandResponseEvent>) => {
  const event = await getEventById(id);

  if (data.eventCode && data.eventCode !== event.eventCode) {
    const existingEvent = await eventRepository.findOne({
      where: { eventCode: data.eventCode },
    });
    if (existingEvent) {
      throw new AppError("事件编号已存在", 400);
    }
  }

  eventRepository.merge(event, data);
  return await eventRepository.save(event);
};

export const deleteEvent = async (id: number) => {
  const event = await getEventById(id);

  const registrationCount = await registrationRepository.count({
    where: { eventId: id },
  });

  if (registrationCount > 0) {
    throw new AppError("该事件下存在报名记录，无法删除", 400);
  }

  await eventRepository.remove(event);
  return true;
};

export const publishEvent = async (id: number) => {
  const event = await getEventById(id);

  if (event.status !== "planned") {
    throw new AppError("只有计划状态的事件才能发布", 400);
  }

  event.status = "published";
  return await eventRepository.save(event);
};

export const settleEvent = async (id: number) => {
  const event = await getEventById(id);

  if (event.status !== "executing") {
    throw new AppError("只有执行中的事件才能结算", 400);
  }

  const registrations = await registrationRepository.find({
    where: { eventId: id, status: "participating" },
  });

  let totalActualReduction = 0;
  let totalIncentive = 0;

  for (const reg of registrations) {
    const incentive = reg.actualReduction * (event.incentivePerUnit || 0);
    reg.incentiveAmount = incentive;
    reg.status = "completed";
    totalActualReduction += Number(reg.actualReduction);
    totalIncentive += incentive;
    await registrationRepository.save(reg);
  }

  event.status = "completed";
  event.actualReduction = totalActualReduction;
  event.totalIncentive = totalIncentive;
  event.settleDate = new Date();

  return await eventRepository.save(event);
};

export const getRegistrations = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { eventId, enterpriseId, status } = params;

  const queryBuilder = registrationRepository.createQueryBuilder("registration");

  if (eventId) {
    queryBuilder.andWhere("registration.eventId = :eventId", { eventId: Number(eventId) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("registration.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (status) {
    queryBuilder.andWhere("registration.status = :status", { status });
  }

  queryBuilder.orderBy("registration.createdAt", "DESC");

  const [registrations, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: registrations, total, page, pageSize };
};

export const createRegistration = async (data: Partial<DRRegistration>) => {
  const event = await getEventById(Number(data.eventId));

  if (event.status !== "published" && event.status !== "registering") {
    throw new AppError("当前事件状态不允许报名", 400);
  }

  if (event.registerDeadline && new Date() > new Date(event.registerDeadline)) {
    throw new AppError("报名已截止", 400);
  }

  const existingRegistration = await registrationRepository.findOne({
    where: {
      eventId: Number(data.eventId),
      enterpriseId: Number(data.enterpriseId),
    },
  });

  if (existingRegistration) {
    throw new AppError("该企业已报名此事件", 400);
  }

  const registration = registrationRepository.create(data);
  const result = await registrationRepository.save(registration);

  const registrationCount = await registrationRepository.count({
    where: { eventId: Number(data.eventId) },
  });
  event.participantCount = registrationCount;
  await eventRepository.save(event);

  return result;
};

export const updateRegistration = async (id: number, data: Partial<DRRegistration>) => {
  const registration = await getRegistrationById(id);

  if (registration.status !== "registered") {
    throw new AppError("只有待审核状态的报名才能修改", 400);
  }

  registrationRepository.merge(registration, data);
  return await registrationRepository.save(registration);
};

export const getRegistrationById = async (id: number) => {
  const registration = await registrationRepository.findOne({ where: { id } });
  if (!registration) {
    throw new AppError("报名记录不存在", 404);
  }
  return registration;
};

export const approveRegistration = async (id: number, approverId?: number, remarks?: string) => {
  const registration = await getRegistrationById(id);

  if (registration.status !== "registered") {
    throw new AppError("只有待审核状态的报名才能审核", 400);
  }

  registration.status = "approved";
  if (approverId !== undefined) {
    registration.approvedBy = approverId;
  }
  registration.approvedAt = new Date();
  if (remarks !== undefined) {
    registration.remarks = remarks;
  }

  return await registrationRepository.save(registration);
};

export const rejectRegistration = async (id: number, approverId?: number, remarks?: string) => {
  const registration = await getRegistrationById(id);

  if (registration.status !== "registered") {
    throw new AppError("只有待审核状态的报名才能审核", 400);
  }

  registration.status = "rejected";
  if (approverId !== undefined) {
    registration.approvedBy = approverId;
  }
  registration.approvedAt = new Date();
  if (remarks !== undefined) {
    registration.remarks = remarks;
  }

  return await registrationRepository.save(registration);
};

export const getMyRegistrations = async (enterpriseId: number, params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { status } = params;

  const queryBuilder = registrationRepository.createQueryBuilder("registration");
  queryBuilder.where("registration.enterpriseId = :enterpriseId", { enterpriseId });

  if (status) {
    queryBuilder.andWhere("registration.status = :status", { status });
  }

  queryBuilder.orderBy("registration.createdAt", "DESC");

  const [registrations, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: registrations, total, page, pageSize };
};

export const getEffectEvaluation = async (eventId: number) => {
  const event = await getEventById(eventId);

  const registrations = await registrationRepository.find({
    where: { eventId },
  });

  const totalCommitted = registrations.reduce(
    (sum: number, reg: DRRegistration) => sum + Number(reg.committedReduction),
    0
  );
  const totalActual = registrations.reduce(
    (sum: number, reg: DRRegistration) => sum + Number(reg.actualReduction),
    0
  );
  const totalIncentive = registrations.reduce(
    (sum: number, reg: DRRegistration) => sum + Number(reg.incentiveAmount),
    0
  );

  const completionRate = totalCommitted > 0 ? (totalActual / totalCommitted) * 100 : 0;

  const participantStats = {
    total: registrations.length,
    approved: registrations.filter((r: DRRegistration) => r.status === "approved" || r.status === "participating" || r.status === "completed").length,
    rejected: registrations.filter((r: DRRegistration) => r.status === "rejected").length,
    completed: registrations.filter((r: DRRegistration) => r.status === "completed").length,
    absent: registrations.filter((r: DRRegistration) => r.status === "absent").length,
  };

  const deviceStats = await registrationRepository
    .createQueryBuilder("reg")
    .select("COUNT(DISTINCT reg.deviceId)", "deviceCount")
    .where("reg.eventId = :eventId", { eventId })
    .andWhere("reg.deviceId IS NOT NULL")
    .getRawOne();

  return {
    event,
    totalCommittedReduction: totalCommitted,
    totalActualReduction: totalActual,
    completionRate: parseFloat(completionRate.toFixed(2)),
    totalIncentive,
    participantStats,
    deviceCount: parseInt(deviceStats.deviceCount) || 0,
    unit: event.unit,
  };
};
