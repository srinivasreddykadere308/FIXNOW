import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth.middleware";

type UserRole = "CUSTOMER" | "WORKER" | "AGENT" | "ADMIN";

export const authorize = (...allowedRoles: UserRole[]) => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};