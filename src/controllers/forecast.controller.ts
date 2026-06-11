import { Request, Response, NextFunction } from "express";
import * as forecastService from "../services/forecast.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getForecastList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await forecastService.getForecastList(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize, "获取预测数据列表成功");
  } catch (error) {
    next(error);
  }
};

export const getForecastById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await forecastService.getForecastById(id);
    successResponse(res, result, "获取预测详情成功");
  } catch (error) {
    next(error);
  }
};

export const createForecast = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await forecastService.createForecast(req.body);
    successResponse(res, result, "创建预测记录成功", 201);
  } catch (error) {
    next(error);
  }
};

export const generateForecast = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await forecastService.generateForecast(req.body);
    successResponse(res, result, "生成预测数据成功");
  } catch (error) {
    next(error);
  }
};

export const getForecastAccuracy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await forecastService.getForecastAccuracy(req.query);
    successResponse(res, result, "获取预测准确率统计成功");
  } catch (error) {
    next(error);
  }
};

export const getForecastCompare = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await forecastService.getForecastCompare(req.query as any);
    successResponse(res, result, "获取预测与实际对比成功");
  } catch (error) {
    next(error);
  }
};
