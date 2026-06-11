import { Request, Response, NextFunction } from "express";
import * as reportService from "../services/report.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await reportService.getReports(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getReportById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await reportService.getReportById(Number(req.params.id));
    successResponse(res, report);
  } catch (error) {
    next(error);
  }
};

export const createReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await reportService.createReport(req.body);
    successResponse(res, report, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await reportService.updateReport(Number(req.params.id), req.body);
    successResponse(res, report, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await reportService.deleteReport(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const generateReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await reportService.generateMonthlyReport(req.body);
    successResponse(res, result, "生成成功");
  } catch (error) {
    next(error);
  }
};

export const publishReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await reportService.publishReport(Number(req.params.id), req.body);
    successResponse(res, report, "发布成功");
  } catch (error) {
    next(error);
  }
};
