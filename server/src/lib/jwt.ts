import jwt from "jsonwebtoken";
import { env } from "../env";

export type TokenPayload = {
  userId: string;
  tokenVersion: number;
};

export function signToken(userId: string, tokenVersion = 0): string {
  return jwt.sign({ sub: userId, tv: tokenVersion }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === "string" || !payload.sub) return null;

    return {
      userId: payload.sub,
      // Tokens issued before tokenVersion existed are version 0.
      tokenVersion: typeof payload.tv === "number" ? payload.tv : 0,
    };
  } catch {
    return null;
  }
}
