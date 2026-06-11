import { Request, Response, NextFunction } from "express";
import * as carbonService from "../services/carbon.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getCarbonEmissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.getCarbonDataList(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getCarbonSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.getCarbonSummary(req.query);
    successResponse(res, result, "查询成功");
  } catch (error) {
    next(error);
  }
};

export const calculateCarbon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = carbonService.calculateCarbonEmission(req.body);
    successResponse(res, result, "换算成功");
  } catch (error) {
    next(error);
  }
};

export const listCarbonBudgets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.listCarbonBudgets(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getCarbonBudgetById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.getCarbonBudgetById(Number(req.params.id));
    successResponse(res, result, "查询成功");
  } catch (error) {
    next(error);
  }
};

export const createCarbonBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.createCarbonBudget(req.body);
    successResponse(res, result, "碳预算创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateCarbonBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.updateCarbonBudget(Number(req.params.id), req.body);
    successResponse(res, result, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const allocateCarbonBudgets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await carbonService.allocateCarbonBudgets(req.body);
    successResponse(res, result, "分摊完成");
  } catch (error) {
    next(error);
  }
};
