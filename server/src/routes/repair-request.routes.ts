import { Router } from "express";

import {
  createRepairRequest,
  getMyRepairRequests,
  getRepairRequestById,
} from "../controllers/repair-request.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Create a repair request
router.post(
  "/",
  authenticate,
  authorize("CUSTOMER"),
  createRepairRequest
);

// Get logged-in customer's repair requests
router.get(
  "/",
  authenticate,
  authorize("CUSTOMER"),
  getMyRepairRequests
);

// Get one repair request by ID
router.get(
  "/:id",
  authenticate,
  authorize("CUSTOMER"),
  getRepairRequestById
);

export default router;