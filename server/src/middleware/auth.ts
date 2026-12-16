import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/errors";
import { verifyToken } from "../lib/jwt";

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required");
    }

    const token = header.slice("Bearer ".length).trim();
    const userId = verifyToken(token);
    if (!userId) {
      throw new ApiError(401, "Invalid or expired token");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new ApiError(401, "Account no longer exists");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
