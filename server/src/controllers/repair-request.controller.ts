import { Response } from "express";

import prisma from "../config/prisma";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

import {
  createRepairRequestSchema,
} from "../validators/repair-request.validator";

export const createRepairRequest = async (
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
        message: "Only customers can create repair requests",
      });
      return;
    }

    const result = createRepairRequestSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten(),
      });
      return;
    }

    const {
      title,
      description,
      categoryId,
      addressId,
    } = result.data;

    const customerProfile = await prisma.customerProfile.findUnique({
      where: {
        userId: req.user.userId,
      },
    });

    if (!customerProfile) {
      res.status(404).json({
        success: false,
        message: "Customer profile not found",
      });
      return;
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        customerId: customerProfile.id,
      },
    });

    if (!address) {
      res.status(404).json({
        success: false,
        message: "Address not found or does not belong to you",
      });
      return;
    }

    if (categoryId) {
      const category = await prisma.serviceCategory.findUnique({
        where: {
          id: categoryId,
        },
      });

      if (!category) {
        res.status(404).json({
          success: false,
          message: "Service category not found",
        });
        return;
      }
    }

    const repairRequest = await prisma.repairRequest.create({
      data: {
        customerId: req.user.userId,
        categoryId,
        addressId,
        title,
        description,
        status: "PENDING",

        statusHistory: {
          create: {
            status: "PENDING",
            note: "Repair request created by customer",
          },
        },
      },

      include: {
        category: true,
        address: true,
        media: true,
        statusHistory: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Repair request created successfully",
      data: repairRequest,
    });
  } catch (error) {
    console.error("Create repair request error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get all repair requests of logged-in customer
export const getMyRepairRequests = async (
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
        message: "Only customers can access their repair requests",
      });
      return;
    }

    const requests = await prisma.repairRequest.findMany({
      where: {
        customerId: req.user.userId,
      },

      include: {
        category: true,
        address: true,
        media: true,
        assignments: true,
        statusHistory: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Get repair requests error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get one repair request by ID
export const getRepairRequestById = async (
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
        message: "Only customers can access repair requests",
      });
      return;
    }

    const requestId = Number(req.params.id);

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
        category: true,
        address: true,
        media: true,
        assignments: true,
        statusHistory: {
          orderBy: {
            createdAt: "desc",
          },
        },
        payment: true,
        review: true,
      },
    });

    if (!repairRequest) {
      res.status(404).json({
        success: false,
        message: "Repair request not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: repairRequest,
    });
  } catch (error) {
    console.error("Get repair request error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};