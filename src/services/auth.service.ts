import { AppDataSource } from "../config/data-source";
import { User } from "../entities/User.entity";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../middleware/errorHandler";

const userRepository = AppDataSource.getRepository(User);

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  password: string;
  name: string;
  role?: string;
  enterpriseId?: number;
  phone?: string;
  email?: string;
}

export const login = async (input: LoginInput) => {
  const user = await userRepository.findOne({ where: { username: input.username } });

  if (!user) {
    throw new AppError("用户名或密码错误", 401);
  }

  if (!user.active) {
    throw new AppError("账户已被禁用", 403);
  }

  const isValid = await bcrypt.compare(input.password, user.password);

  if (!isValid) {
    throw new AppError("用户名或密码错误", 401);
  }

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      enterpriseId: user.enterpriseId,
    },
    (process.env.JWT_SECRET as string) || "default-secret",
    { expiresIn: (process.env.JWT_EXPIRES_IN as string) || "7d" } as any
  );

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      enterpriseId: user.enterpriseId,
      phone: user.phone,
      email: user.email,
    },
  };
};

export const register = async (input: RegisterInput) => {
  const existingUser = await userRepository.findOne({ where: { username: input.username } });

  if (existingUser) {
    throw new AppError("用户名已存在", 400);
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  const user = userRepository.create({
    username: input.username,
    password: hashedPassword,
    name: input.name,
    role: (input.role as any) || "enterprise",
    enterpriseId: input.enterpriseId,
    phone: input.phone,
    email: input.email,
  });

  await userRepository.save(user);

  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
  };
};

export const getUserById = async (id: number) => {
  const user = await userRepository.findOne({ where: { id } });
  if (!user) {
    throw new AppError("用户不存在", 404);
  }
  return user;
};

export const updateUser = async (id: number, data: Partial<User>) => {
  const user = await getUserById(id);
  
  if (data.password) {
    data.password = await bcrypt.hash(data.password, 10);
  }

  userRepository.merge(user, data);
  return await userRepository.save(user);
};

export const listUsers = async (params: any) => {
  const { page, pageSize, skip } = getPaginationParams(params);
  
  const [users, total] = await userRepository.findAndCount({
    skip,
    take: pageSize,
    order: { createdAt: "DESC" },
  });

  return { list: users, total, page, pageSize };
};

function getPaginationParams(query: any) {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || parseInt(process.env.PAGE_SIZE || "20");
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}
