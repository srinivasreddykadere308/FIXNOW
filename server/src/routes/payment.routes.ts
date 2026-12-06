import { Router } from "express";
import {
  createPaymentOrder,
  verifyPayment,
} from "../controllers/payment.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Create Razorpay order
router.post(
  "/:requestId/order",
  authenticate,
  authorize("CUSTOMER"),
  createPaymentOrder
);

// Verify Razorpay payment
router.post(
  "/verify",
  authenticate,
  authorize("CUSTOMER"),
  verifyPayment
);

export default router;