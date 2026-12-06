
import { Router } from "express";
import { uploadRepairRequestMedia } from "../controllers/media.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import upload from "../middleware/upload.middleware";

const router = Router();

router.post(
  "/repair-requests/:requestId",
  authenticate,
  authorize("CUSTOMER"),
  upload.single("media"),
  uploadRepairRequestMedia
);

export default router;
