import { Request, Response, NextFunction } from "express";
import * as deviceService from "../services/device.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getDevices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await deviceService.getDevices(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getDeviceById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const device = await deviceService.getDeviceById(Number(req.params.id));
    successResponse(res, device);
  } catch (error) {
    next(error);
  }
};

export const createDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const device = await deviceService.createDevice(req.body);
    successResponse(res, device, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const device = await deviceService.updateDevice(Number(req.params.id), req.body);
    successResponse(res, device, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deviceService.deleteDevice(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const startDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { operatorId, reason } = req.body;
    const result = await deviceService.startDevice(Number(req.params.id), operatorId, reason);
    successResponse(res, result, "设备启动成功");
  } catch (error) {
    next(error);
  }
};

export const stopDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { operatorId, reason } = req.body;
    const result = await deviceService.stopDevice(Number(req.params.id), operatorId, reason);
    successResponse(res, result, "设备停止成功");
  } catch (error) {
    next(error);
  }
};

export const getDeviceStatusLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await deviceService.getDeviceStatusLogs(Number(req.params.id), req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getDeviceStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await deviceService.getDeviceStats();
    successResponse(res, stats);
  } catch (error) {
    next(error);
  }
};

export const getRunningDevices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await deviceService.getRunningDevices(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};
