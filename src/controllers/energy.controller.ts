import { Request, Response, NextFunction } from "express";
import * as energyService from "../services/energy.service";
import { successResponse } from "../utils/response";

export const getRealtimeData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await energyService.getRealtimeData(req.query);
    successResponse(res, result, "获取实时负荷数据成功");
  } catch (error) {
    next(error);
  }
};

export const getStatistics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await energyService.getStatistics(req.query as any);
    successResponse(res, result, "获取能耗统计数据成功");
  } catch (error) {
    next(error);
  }
};

export const getTrendData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await energyService.getTrendData(req.query as any);
    successResponse(res, result, "获取能耗趋势数据成功");
  } catch (error) {
    next(error);
  }
};

export const getRanking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await energyService.getRanking(req.query as any);
    successResponse(res, result, "获取能耗排名成功");
  } catch (error) {
    next(error);
  }
};

export const reportEnergyData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await energyService.reportEnergyData(req.body);
    successResponse(res, result, "上报能耗数据成功", 201);
  } catch (error) {
    next(error);
  }
};

export const getSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await energyService.getSummary(req.query);
    successResponse(res, result, "获取能耗总览数据成功");
  } catch (error) {
    next(error);
  }
};
