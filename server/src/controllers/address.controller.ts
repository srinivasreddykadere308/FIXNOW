import { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";

import prisma from "../config/prisma";
import { createAddressSchema } from "../validators/address.validator";

export const createAddress = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const data = createAddressSchema.parse(req.body);

    const customerProfile = await prisma.customerProfile.findUnique({
      where: {
        userId: req.user.userId,
      },
    });

    if (!customerProfile) {
      return res.status(403).json({
        success: false,
        message: "Only customers can create addresses",
      });
    }

    const address = await prisma.address.create({
      data: {
        customerId: customerProfile.id,
        label: data.label,
        addressLine: data.addressLine,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        latitude: data.latitude,
        longitude: data.longitude,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: {
        address,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        message: "Invalid address data",
        errors: error,
      });
    }

    console.error("Create address error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const getMyAddresses = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const customerProfile = await prisma.customerProfile.findUnique({
      where: {
        userId: req.user.userId,
      },
    });

    if (!customerProfile) {
      return res.status(403).json({
        success: false,
        message: "Only customers can access addresses",
      });
    }

    const addresses = await prisma.address.findMany({
      where: {
        customerId: customerProfile.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        addresses,
      },
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};