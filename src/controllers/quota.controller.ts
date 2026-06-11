import { Request, Response, NextFunction } from "express";
import * as quotaService from "../services/quota.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const createQuota = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await quotaService.createQuota(req.body);
    successResponse(res, result, "定额创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const getQuotaById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await quotaService.getQuotaById(Number(req.params.id));
    successResponse(res, result, "查询成功");
  } catch (error) {
    next(error);
  }
};

export const listQuotas = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await quotaService.listQuotas(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const updateQuota = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await quotaService.updateQuota(Number(req.params.id), req.body);
    successResponse(res, result, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteQuota = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await quotaService.deleteQuota(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const getQuotaUsage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await quotaService.getQuotaUsage(Number(req.params.enterpriseId), req.query);
    successResponse(res, result, "查询成功");
  } catch (error) {
    next(error);
  }
};

export const batchAllocate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await quotaService.batchAllocate(req.body);
    successResponse(res, result, "批量分摊完成");
  } catch (error) {
    next(error);
  }
};
