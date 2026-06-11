import { AppDataSource } from "../config/data-source";
import { Alert, AlertSubscription, AlertNotification, AlertType, AlertSeverity, AlertStatus, AlertChannel } from "../entities/Alert.entity";
import { User } from "../entities/User.entity";
import { Enterprise } from "../entities/Enterprise.entity";
import { AppError } from "../middleware/errorHandler";
import { getPaginationParams } from "../utils/response";

const alertRepository = AppDataSource.getRepository(Alert);
const subscriptionRepository = AppDataSource.getRepository(AlertSubscription);
const notificationRepository = AppDataSource.getRepository(AlertNotification);
const userRepository = AppDataSource.getRepository(User);
const enterpriseRepository = AppDataSource.getRepository(Enterprise);

export const getAlerts = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { alertType, severity, status, enterpriseId, keyword } = params;

  const queryBuilder = alertRepository.createQueryBuilder("alert");

  if (alertType) {
    queryBuilder.andWhere("alert.alertType = :alertType", { alertType });
  }

  if (severity) {
    queryBuilder.andWhere("alert.severity = :severity", { severity });
  }

  if (status) {
    queryBuilder.andWhere("alert.status = :status", { status });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("alert.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (keyword) {
    queryBuilder.andWhere(
      "(alert.title LIKE :keyword OR alert.content LIKE :keyword)",
      { keyword: `%${keyword}%` }
    );
  }

  queryBuilder.orderBy("alert.createdAt", "DESC");

  const [alerts, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: alerts, total, page, pageSize };
};

export const getAlertById = async (id: number) => {
  const alert = await alertRepository.findOne({ where: { id } });
  if (!alert) {
    throw new AppError("告警不存在", 404);
  }
  return alert;
};

export const createAlert = async (data: Partial<Alert>) => {
  if (data.enterpriseId) {
    const enterprise = await enterpriseRepository.findOne({ where: { id: data.enterpriseId } });
    if (!enterprise) {
      throw new AppError("关联企业不存在", 400);
    }
  }

  const alert = alertRepository.create(data);
  const savedAlert = await alertRepository.save(alert);

  await createNotificationsForAlert(savedAlert);

  return savedAlert;
};

const createNotificationsForAlert = async (alert: Alert) => {
  const subscriptions = await subscriptionRepository.find({
    where: {
      alertType: alert.alertType,
      enabled: true,
      ...(alert.enterpriseId ? { enterpriseId: alert.enterpriseId } : {}),
    },
  });

  const notifications: AlertNotification[] = [];

  for (const subscription of subscriptions) {
    const user = await userRepository.findOne({ where: { id: subscription.userId } });
    if (!user) continue;

    const notification = notificationRepository.create({
      alertId: alert.id,
      userId: subscription.userId,
      channel: subscription.channel,
      targetAddress: subscription.targetAddress || user.email || user.phone || "",
      sent: false,
      retryCount: 0,
    });

    notifications.push(notification);
  }

  if (notifications.length > 0) {
    await notificationRepository.save(notifications);
  }

  return notifications;
};

export const markAlertAsRead = async (id: number) => {
  const alert = await getAlertById(id);

  if (alert.status === "unread") {
    alert.status = "read";
    alert.readAt = new Date();
    await alertRepository.save(alert);
  }

  return alert;
};

export const handleAlert = async (id: number, data: { handleNotes?: string; handledBy?: number }) => {
  const alert = await getAlertById(id);

  alert.status = "handled";
  alert.handledAt = new Date();
  if (data.handleNotes) {
    alert.handleNotes = data.handleNotes;
  }
  if (data.handledBy) {
    alert.handledBy = data.handledBy;
  }

  return await alertRepository.save(alert);
};

export const getUnreadCount = async (params: any) => {
  const { enterpriseId, alertType, severity } = params;

  const queryBuilder = alertRepository
    .createQueryBuilder("alert")
    .where("alert.status = :status", { status: "unread" });

  if (enterpriseId) {
    queryBuilder.andWhere("alert.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (alertType) {
    queryBuilder.andWhere("alert.alertType = :alertType", { alertType });
  }

  if (severity) {
    queryBuilder.andWhere("alert.severity = :severity", { severity });
  }

  const count = await queryBuilder.getCount();

  return { unreadCount: count };
};

export const getSubscriptions = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  const { userId, enterpriseId, alertType, channel, enabled } = params;

  const queryBuilder = subscriptionRepository.createQueryBuilder("subscription");

  if (userId) {
    queryBuilder.andWhere("subscription.userId = :userId", { userId: Number(userId) });
  }

  if (enterpriseId) {
    queryBuilder.andWhere("subscription.enterpriseId = :enterpriseId", { enterpriseId: Number(enterpriseId) });
  }

  if (alertType) {
    queryBuilder.andWhere("subscription.alertType = :alertType", { alertType });
  }

  if (channel) {
    queryBuilder.andWhere("subscription.channel = :channel", { channel });
  }

  if (enabled !== undefined) {
    queryBuilder.andWhere("subscription.enabled = :enabled", { enabled: enabled === "true" || enabled === true });
  }

  queryBuilder.orderBy("subscription.createdAt", "DESC");

  const [subscriptions, total] = await queryBuilder.skip(skip).take(pageSize).getManyAndCount();

  return { list: subscriptions, total, page, pageSize };
};

export const getSubscriptionById = async (id: number) => {
  const subscription = await subscriptionRepository.findOne({ where: { id } });
  if (!subscription) {
    throw new AppError("订阅不存在", 404);
  }
  return subscription;
};

export const createSubscription = async (data: Partial<AlertSubscription>) => {
  if (data.userId) {
    const user = await userRepository.findOne({ where: { id: data.userId } });
    if (!user) {
      throw new AppError("用户不存在", 400);
    }
  }

  if (data.enterpriseId) {
    const enterprise = await enterpriseRepository.findOne({ where: { id: data.enterpriseId } });
    if (!enterprise) {
      throw new AppError("关联企业不存在", 400);
    }
  }

  if (data.userId && data.alertType && data.channel) {
    const existingSubscription = await subscriptionRepository.findOne({
      where: {
        userId: data.userId,
        alertType: data.alertType,
        channel: data.channel,
        ...(data.enterpriseId ? { enterpriseId: data.enterpriseId } : {}),
      },
    });
    if (existingSubscription) {
      throw new AppError("该类型订阅已存在", 400);
    }
  }

  const subscription = subscriptionRepository.create(data);
  return await subscriptionRepository.save(subscription);
};

export const updateSubscription = async (id: number, data: Partial<AlertSubscription>) => {
  const subscription = await getSubscriptionById(id);

  subscriptionRepository.merge(subscription, data);
  return await subscriptionRepository.save(subscription);
};

export const deleteSubscription = async (id: number) => {
  const subscription = await getSubscriptionById(id);
  await subscriptionRepository.remove(subscription);
  return true;
};

const sendNotification = async (notification: AlertNotification): Promise<boolean> => {
  try {
    console.log(`发送告警通知: 通道=${notification.channel}, 目标=${notification.targetAddress}`);
    return true;
  } catch (error) {
    console.error("发送告警通知失败:", error);
    return false;
  }
};

export const testSubscription = async (id: number) => {
  const subscription = await getSubscriptionById(id);

  const testAlert: Partial<Alert> = {
    alertType: subscription.alertType,
    severity: "info",
    status: "unread",
    enterpriseId: subscription.enterpriseId,
    title: "测试告警",
    content: "这是一条测试告警，用于验证告警通知功能是否正常。",
    data: { test: true },
  };

  const alert = await createAlert(testAlert);

  const notification = notificationRepository.create({
    alertId: alert.id,
    userId: subscription.userId,
    channel: subscription.channel,
    targetAddress: subscription.targetAddress || "",
    sent: false,
    retryCount: 0,
  });

  const sent = await sendNotification(notification);

  notification.sent = sent;
  if (sent) {
    notification.sentAt = new Date();
  } else {
    notification.errorMessage = "发送失败";
  }
  await notificationRepository.save(notification);

  return {
    subscriptionId: id,
    alertId: alert.id,
    channel: subscription.channel,
    targetAddress: subscription.targetAddress,
    sent,
    message: sent ? "测试告警发送成功" : "测试告警发送失败",
  };
};
