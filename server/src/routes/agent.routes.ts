import { Router } from "express";

import {
  classifyRepairRequest,
  assignWorkerToRepairRequest,
} from "../controllers/agent.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Agent/Admin can classify a repair request
router.patch(
  "/repair-requests/:id/classify",
  authenticate,
  authorize("AGENT", "ADMIN"),
  classifyRepairRequest
);
router.patch(
  "/repair-requests/:id/assign",
  authenticate,
  authorize("AGENT", "ADMIN"),
  assignWorkerToRepairRequest
);

export default router;