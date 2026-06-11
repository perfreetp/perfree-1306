import { Request, Response, NextFunction } from "express";
import * as anomalyService from "../services/anomaly.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getAnomalyList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await anomalyService.getAnomalyList(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize, "获取异常列表成功");
  } catch (error) {
    next(error);
  }
};

export const getAnomalyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await anomalyService.getAnomalyById(id);
    successResponse(res, result, "获取异常详情成功");
  } catch (error) {
    next(error);
  }
};

export const createAnomaly = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await anomalyService.createAnomaly(req.body);
    successResponse(res, result, "创建异常记录成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateAnomaly = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await anomalyService.updateAnomaly(id, req.body);
    successResponse(res, result, "更新异常记录成功");
  } catch (error) {
    next(error);
  }
};

export const deleteAnomaly = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    await anomalyService.deleteAnomaly(id);
    successResponse(res, null, "删除异常记录成功");
  } catch (error) {
    next(error);
  }
};

export const getAnomalyStatsSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await anomalyService.getAnomalyStatsSummary(req.query);
    successResponse(res, result, "获取异常统计汇总成功");
  } catch (error) {
    next(error);
  }
};

export const detectAnomalies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await anomalyService.detectAnomalies(req.body);
    successResponse(res, result, "异常检测执行成功");
  } catch (error) {
    next(error);
  }
};
