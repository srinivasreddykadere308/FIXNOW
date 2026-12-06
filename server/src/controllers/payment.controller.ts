import { Response } from "express";
import prisma from "../config/prisma";
import razorpay from "../config/razorpay";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import crypto from "crypto";
export const createPaymentOrder = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    if (req.user.role !== "CUSTOMER") {
      res.status(403).json({
        success: false,
        message: "Only customers can create payment orders",
      });
      return;
    }

    const requestId = Number(req.params.requestId);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid repair request ID",
      });
      return;
    }

    const repairRequest = await prisma.repairRequest.findFirst({
      where: {
        id: requestId,
        customerId: req.user.userId,
      },
      include: {
        payment: true,
      },
    });

    if (!repairRequest) {
      res.status(404).json({
        success: false,
        message: "Repair request not found",
      });
      return;
    }

    if (repairRequest.status !== "COMPLETED") {
      res.status(400).json({
        success: false,
        message: "Payment is available only for completed repairs",
      });
      return;
    }

    if (!repairRequest.finalPrice || repairRequest.finalPrice <= 0) {
      res.status(400).json({
        success: false,
        message: "Final repair price is not available",
      });
      return;
    }

    if (repairRequest.payment?.status === "PAID") {
      res.status(400).json({
        success: false,
        message: "Payment has already been completed",
      });
      return;
    }

    const amountInPaise = Math.round(repairRequest.finalPrice * 100);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `fixnow_request_${requestId}`,
    });

    const payment = await prisma.payment.upsert({
      where: {
        requestId,
      },
      update: {
        amount: repairRequest.finalPrice,
        status: "PENDING",
        razorpayOrderId: order.id,
      },
      create: {
        requestId,
        amount: repairRequest.finalPrice,
        status: "PENDING",
        razorpayOrderId: order.id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      data: {
        paymentId: payment.id,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    console.error("Create payment order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};
export const verifyPayment = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    if (req.user.role !== "CUSTOMER") {
      res.status(403).json({
        success: false,
        message: "Only customers can verify payments",
      });
      return;
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      res.status(400).json({
        success: false,
        message: "Payment verification details are required",
      });
      return;
    }

    const payment = await prisma.payment.findFirst({
      where: {
        razorpayOrderId: razorpay_order_id,
        request: {
          customerId: req.user.userId,
        },
      },
    });

    if (!payment) {
      res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
      return;
    }

    if (payment.status === "PAID") {
      res.status(400).json({
        success: false,
        message: "Payment is already verified",
      });
      return;
    }

    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET!
      )
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
      return;
    }

    const updatedPayment = await prisma.payment.update({
      where: {
        id: payment.id,
      },
      data: {
        status: "PAID",
        razorpayPaymentId: razorpay_payment_id,
      },
    });

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: updatedPayment,
    });
  } catch (error) {
    console.error("Verify payment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify payment",
    });
  }
};
