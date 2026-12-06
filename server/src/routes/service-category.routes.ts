import { Router } from "express";

import {
  getServiceCategories,
  createServiceCategory,
} from "../controllers/service-category.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Anyone authenticated can view service categories
router.get("/", authenticate, getServiceCategories);

// Only admins can create service categories
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  createServiceCategory
);

export default router;