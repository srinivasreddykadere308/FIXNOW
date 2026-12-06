import { Router } from "express";

import {
  authenticate,
  AuthenticatedRequest,
} from "../middleware/auth.middleware";

import { authorize } from "../middleware/role.middleware";

const router = Router();

router.get(
  "/protected",
  authenticate,
  authorize("WORKER"),
  (req: AuthenticatedRequest, res) => {
    res.status(200).json({
      success: true,
      message: "You have access to this protected route",
      user: req.user,
    });
  }
);

export default router;