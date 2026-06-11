import { Request, Response, NextFunction } from "express";
import * as tariffService from "../services/tariff.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const createTariff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await tariffService.createTariff(req.body);
    successResponse(res, result, "电价创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const getTariffById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await tariffService.getTariffById(Number(req.params.id));
    successResponse(res, result, "查询成功");
  } catch (error) {
    next(error);
  }
};

export const listTariffs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await tariffService.listTariffs(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const updateTariff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await tariffService.updateTariff(Number(req.params.id), req.body);
    successResponse(res, result, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteTariff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await tariffService.deleteTariff(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const calculateCost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await tariffService.calculateCost(req.body);
    successResponse(res, result, "测算成功");
  } catch (error) {
    next(error);
  }
};
