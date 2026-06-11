import { Request, Response, NextFunction } from "express";
import * as billService from "../services/bill.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getBills = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await billService.getBills(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getBillById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bill = await billService.getBillById(Number(req.params.id));
    successResponse(res, bill);
  } catch (error) {
    next(error);
  }
};

export const getBillItems = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await billService.getBillItems(Number(req.params.id));
    successResponse(res, items);
  } catch (error) {
    next(error);
  }
};

export const createBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bill = await billService.createBill(req.body);
    successResponse(res, bill, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bill = await billService.updateBill(Number(req.params.id), req.body);
    successResponse(res, bill, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await billService.deleteBill(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const generateMonthlyBills = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await billService.generateMonthlyBills(req.body);
    successResponse(res, result, "生成成功");
  } catch (error) {
    next(error);
  }
};

export const payBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bill = await billService.payBill(Number(req.params.id), req.body);
    successResponse(res, bill, "支付成功");
  } catch (error) {
    next(error);
  }
};

export const getEnterpriseBills = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await billService.getEnterpriseBills(
      Number(req.params.enterpriseId),
      req.query
    );
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const splitBill = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await billService.splitBill(req.body);
    successResponse(res, result, "分摊成功");
  } catch (error) {
    next(error);
  }
};
