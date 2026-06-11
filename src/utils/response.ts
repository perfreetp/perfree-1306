import { Response } from "express";

export const successResponse = (
  res: Response,
  data: any = null,
  message: string = "操作成功",
  statusCode: number = 200
) => {
  res.status(statusCode).json({
    code: 0,
    message,
    data,
  });
};

export const paginatedResponse = (
  res: Response,
  data: any[],
  total: number,
  page: number,
  pageSize: number,
  message: string = "查询成功"
) => {
  res.status(200).json({
    code: 0,
    message,
    data: {
      list: data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    },
  });
};

export const getPaginationParams = (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || parseInt(process.env.PAGE_SIZE || "20");
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
};
