import { Request, Response, NextFunction } from "express";
import * as enterpriseService from "../services/enterprise.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getEnterprises = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await enterpriseService.getEnterprises(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getEnterpriseById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enterprise = await enterpriseService.getEnterpriseById(Number(req.params.id));
    successResponse(res, enterprise);
  } catch (error) {
    next(error);
  }
};

export const createEnterprise = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enterprise = await enterpriseService.createEnterprise(req.body);
    successResponse(res, enterprise, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateEnterprise = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enterprise = await enterpriseService.updateEnterprise(Number(req.params.id), req.body);
    successResponse(res, enterprise, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteEnterprise = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await enterpriseService.deleteEnterprise(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const getEnterpriseStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await enterpriseService.getEnterpriseStats();
    successResponse(res, stats);
  } catch (error) {
    next(error);
  }
};
