import { Request, Response } from "express";
import prisma from "../config/prisma";

export const createServiceCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, description, basePrice } = req.body;

    if (!name || typeof name !== "string") {
      res.status(400).json({
        success: false,
        message: "Category name is required",
      });
      return;
    }

    const existingCategory = await prisma.serviceCategory.findUnique({
      where: {
        name,
      },
    });

    if (existingCategory) {
      res.status(409).json({
        success: false,
        message: "Service category already exists",
      });
      return;
    }

    const category = await prisma.serviceCategory.create({
      data: {
        name,
        description,
        basePrice: basePrice ?? 0,
      },
    });

    res.status(201).json({
      success: true,
      message: "Service category created successfully",
      data: category,
    });
  } catch (error) {
    console.error("Create service category error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getServiceCategories = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await prisma.serviceCategory.findMany({
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Get service categories error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};