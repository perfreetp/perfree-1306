import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import { successResponse, paginatedResponse } from "../utils/response";
import { AuthRequest } from "../middleware/auth";

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.login(req.body);
    successResponse(res, result, "登录成功");
  } catch (error) {
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.register(req.body);
    successResponse(res, result, "注册成功", 201);
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ code: 401, message: "未登录" });
    }
    const user = await authService.getUserById(req.user.id);
    const { password, ...userWithoutPassword } = user as any;
    successResponse(res, userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.listUsers(req.query);
    paginatedResponse(res, result.list, result.total, result.page, result.pageSize);
  } catch (error) {
    next(error);
  }
};
