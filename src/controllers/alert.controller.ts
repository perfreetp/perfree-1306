import { Request, Response, NextFunction } from "express";
import * as alertService from "../services/alert.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getAlerts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await alertService.getAlerts(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getAlertById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await alertService.getAlertById(Number(req.params.id));
    successResponse(res, alert);
  } catch (error) {
    next(error);
  }
};

export const createAlert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await alertService.createAlert(req.body);
    successResponse(res, alert, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const markAlertAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await alertService.markAlertAsRead(Number(req.params.id));
    successResponse(res, alert, "标记已读成功");
  } catch (error) {
    next(error);
  }
};

export const handleAlert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await alertService.handleAlert(Number(req.params.id), req.body);
    successResponse(res, alert, "处理成功");
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await alertService.getUnreadCount(req.query);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
};

export const getSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await alertService.getSubscriptions(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const createSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subscription = await alertService.createSubscription(req.body);
    successResponse(res, subscription, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subscription = await alertService.updateSubscription(Number(req.params.id), req.body);
    successResponse(res, subscription, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await alertService.deleteSubscription(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const testSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await alertService.testSubscription(Number(req.params.id));
    successResponse(res, result, "测试完成");
  } catch (error) {
    next(error);
  }
};
