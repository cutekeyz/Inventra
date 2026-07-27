/// <reference types="node" />
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { JWT_SECRET } from "../config/env.js";


export interface AuthPayload {
  userId: string;
  email: string;
  role: Role;
}

// Extend Express Request interface to include authenticated user payload
export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

// const JWT_SECRET = process.env.JWT_SECRET || "your-fallback-secret-key";

// 1. Authenticate Token Middleware
export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({ error: "Access token missing or invalid" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: "Token is invalid or expired" });
    return;
  }
};

// 2. Role-Based Authorization Middleware
export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthenticated" });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Forbidden: Requires one of the following roles: ${allowedRoles.join(", ")}`,
      });
      return;
    }

    next();
  };
};