import { Request, Response, NextFunction } from "express";
import * as rankingService from "../services/ranking.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getEnergyRanking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await rankingService.getEnergyRanking(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getCarbonRanking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await rankingService.getCarbonRanking(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getCostRanking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await rankingService.getCostRanking(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getEfficiencyRanking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await rankingService.getEfficiencyRanking(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getRankingTrend = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await rankingService.getRankingTrend(req.query);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
};
