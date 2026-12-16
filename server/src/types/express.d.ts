import type { User } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      /** Set by the requireAuth middleware. */
      user?: User;
    }
  }
}

export {};
