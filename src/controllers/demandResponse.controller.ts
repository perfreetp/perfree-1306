import { Request, Response, NextFunction } from "express";
import * as demandResponseService from "../services/demandResponse.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await demandResponseService.getEvents(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await demandResponseService.getEventById(Number(req.params.id));
    successResponse(res, event);
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await demandResponseService.createEvent(req.body);
    successResponse(res, event, "创建成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await demandResponseService.updateEvent(Number(req.params.id), req.body);
    successResponse(res, event, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await demandResponseService.deleteEvent(Number(req.params.id));
    successResponse(res, null, "删除成功");
  } catch (error) {
    next(error);
  }
};

export const publishEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await demandResponseService.publishEvent(Number(req.params.id));
    successResponse(res, event, "发布成功");
  } catch (error) {
    next(error);
  }
};

export const settleEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await demandResponseService.settleEvent(Number(req.params.id));
    successResponse(res, event, "结算成功");
  } catch (error) {
    next(error);
  }
};

export const getRegistrations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await demandResponseService.getRegistrations(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const createRegistration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const registration = await demandResponseService.createRegistration(req.body);
    successResponse(res, registration, "报名成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateRegistration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const registration = await demandResponseService.updateRegistration(Number(req.params.id), req.body);
    successResponse(res, registration, "更新成功");
  } catch (error) {
    next(error);
  }
};

export const approveRegistration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { approverId, remarks } = req.body;
    const registration = await demandResponseService.approveRegistration(
      Number(req.params.id),
      approverId,
      remarks
    );
    successResponse(res, registration, "审核通过");
  } catch (error) {
    next(error);
  }
};

export const rejectRegistration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { approverId, remarks } = req.body;
    const registration = await demandResponseService.rejectRegistration(
      Number(req.params.id),
      approverId,
      remarks
    );
    successResponse(res, registration, "审核拒绝");
  } catch (error) {
    next(error);
  }
};

export const getMyRegistrations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enterpriseId = Number(req.query.enterpriseId);
    const result = await demandResponseService.getMyRegistrations(enterpriseId, req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};

export const getEffectEvaluation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const effect = await demandResponseService.getEffectEvaluation(Number(req.params.eventId));
    successResponse(res, effect);
  } catch (error) {
    next(error);
  }
};
