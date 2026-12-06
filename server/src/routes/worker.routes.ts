import { Router } from "express";
import {
  getMyAssignedJobs,
  acceptJob,
  startJob,
  completeJob,
} from "../controllers/worker.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Get all jobs assigned to the logged-in worker
router.get(
  "/jobs",
  authenticate,
  authorize("WORKER"),
  getMyAssignedJobs
);

// Accept an assigned job
router.patch(
  "/jobs/:id/accept",
  authenticate,
  authorize("WORKER"),
  acceptJob
);

// Start an accepted job
router.patch(
  "/jobs/:id/start",
  authenticate,
  authorize("WORKER"),
  startJob
);

// Complete a job
router.patch(
  "/jobs/:id/complete",
  authenticate,
  authorize("WORKER"),
  completeJob
);

export default router;