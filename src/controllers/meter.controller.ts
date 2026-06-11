import { Request, Response, NextFunction } from "express";
import * as meterService from "../services/meter.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getMeters = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await meterService.getMeters(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize, "查询表计列表成功");
  } catch (error) {
    next(error);
  }
};

export const getMeterById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const meter = await meterService.getMeterById(id);
    successResponse(res, meter, "获取表计详情成功");
  } catch (error) {
    next(error);
  }
};

export const createMeter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const meter = await meterService.createMeter(req.body);
    successResponse(res, meter, "创建表计成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateMeter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const meter = await meterService.updateMeter(id, req.body);
    successResponse(res, meter, "更新表计成功");
  } catch (error) {
    next(error);
  }
};

export const deleteMeter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await meterService.deleteMeter(id);
    successResponse(res, result, "删除表计成功");
  } catch (error) {
    next(error);
  }
};

export const getMeterData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const meterId = parseInt(req.params.id);
    const result = await meterService.getMeterData(meterId, req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize, "获取表计能耗数据成功");
  } catch (error) {
    next(error);
  }
};

export const bindMeter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const meter = await meterService.bindMeter(id, req.body);
    successResponse(res, meter, "绑定表计成功");
  } catch (error) {
    next(error);
  }
};

export const batchImportMeters = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await meterService.batchImportMeters(req.body);
    successResponse(res, result, "批量导入表计完成");
  } catch (error) {
    next(error);
  }
};
