import { Request, Response, NextFunction } from "express";
import * as buildingService from "../services/building.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getBuildings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await buildingService.getBuildings(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getBuildingById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const building = await buildingService.getBuildingById(Number(req.params.id));
    successResponse(res, building);
  } catch (error) {
    next(error);
  }
};

export const createBuilding = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const building = await buildingService.createBuilding(req.body);
    successResponse(res, building, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateBuilding = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const building = await buildingService.updateBuilding(Number(req.params.id), req.body);
    successResponse(res, building, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteBuilding = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await buildingService.deleteBuilding(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const getEnterprisesByBuilding = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await buildingService.getEnterprisesByBuilding(Number(req.params.id), req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getBuildingStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await buildingService.getBuildingStats();
    successResponse(res, stats);
  } catch (error) {
    next(error);
  }
};
