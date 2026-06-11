import { Request, Response, NextFunction } from "express";
import * as suggestionService from "../services/suggestion.service";
import { successResponse, paginatedResponse } from "../utils/response";

export const getSuggestionList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await suggestionService.getSuggestionList(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize, "获取节能建议列表成功");
  } catch (error) {
    next(error);
  }
};

export const getSuggestionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await suggestionService.getSuggestionById(id);
    successResponse(res, result, "获取节能建议详情成功");
  } catch (error) {
    next(error);
  }
};

export const createSuggestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await suggestionService.createSuggestion(req.body);
    successResponse(res, result, "创建节能建议成功", 201);
  } catch (error) {
    next(error);
  }
};

export const updateSuggestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const result = await suggestionService.updateSuggestion(id, req.body);
    successResponse(res, result, "更新节能建议成功");
  } catch (error) {
    next(error);
  }
};

export const deleteSuggestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    await suggestionService.deleteSuggestion(id);
    successResponse(res, null, "删除节能建议成功");
  } catch (error) {
    next(error);
  }
};

export const getSuggestionStatsSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await suggestionService.getSuggestionStatsSummary(req.query);
    successResponse(res, result, "获取节能建议统计成功");
  } catch (error) {
    next(error);
  }
};

export const generateSuggestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await suggestionService.generateSuggestions(req.body);
    successResponse(res, result, "自动生成节能建议成功");
  } catch (error) {
    next(error);
  }
};
