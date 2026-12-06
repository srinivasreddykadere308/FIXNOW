import { Response } from "express";

import prisma from "../config/prisma";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export const classifyRepairRequest = async (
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

    if (req.user.role !== "AGENT" && req.user.role !== "ADMIN") {
      res.status(403).json({
        success: false,
        message: "Only agents or admins can classify repair requests",
      });
      return;
    }

    const requestId = Number(req.params.id);
    const categoryId = Number(req.body.categoryId);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid repair request ID",
      });
      return;
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      res.status(400).json({
        success: false,
        message: "Valid category ID is required",
      });
      return;
    }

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

    const repairRequest = await prisma.repairRequest.findUnique({
      where: {
        id: requestId,
      },
    });

    if (!repairRequest) {
      res.status(404).json({
        success: false,
        message: "Repair request not found",
      });
      return;
    }

    if (
      repairRequest.status !== "PENDING" &&
      repairRequest.status !== "CLASSIFIED"
    ) {
      res.status(400).json({
        success: false,
        message: "This repair request cannot be classified in its current status",
      });
      return;
    }

    const updatedRequest = await prisma.repairRequest.update({
      where: {
        id: requestId,
      },
      data: {
        categoryId,
        classifiedById:
          req.user.role === "AGENT"
            ? (
                await prisma.agentProfile.findUnique({
                  where: {
                    userId: req.user.userId,
                  },
                })
              )?.id
            : null,
        status: "CLASSIFIED",

        statusHistory: {
          create: {
            status: "CLASSIFIED",
            note: `Request classified as ${category.name}`,
          },
        },
      },
      include: {
        category: true,
        address: true,
        statusHistory: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Repair request classified successfully",
      data: updatedRequest,
    });
  } catch (error) {
    console.error("Classify repair request error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const assignWorkerToRepairRequest = async (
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

    if (req.user.role !== "AGENT" && req.user.role !== "ADMIN") {
      res.status(403).json({
        success: false,
        message: "Only agents or admins can assign workers",
      });
      return;
    }

    const requestId = Number(req.params.id);
    const workerId = Number(req.body.workerId);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid repair request ID",
      });
      return;
    }

    if (!Number.isInteger(workerId) || workerId <= 0) {
      res.status(400).json({
        success: false,
        message: "Valid worker ID is required",
      });
      return;
    }

    const repairRequest = await prisma.repairRequest.findUnique({
      where: {
        id: requestId,
      },
    });

    if (!repairRequest) {
      res.status(404).json({
        success: false,
        message: "Repair request not found",
      });
      return;
    }

    if (repairRequest.status !== "CLASSIFIED") {
      res.status(400).json({
        success: false,
        message: "Only classified repair requests can be assigned",
      });
      return;
    }

    const worker = await prisma.user.findFirst({
      where: {
        id: workerId,
        role: "WORKER",
        status: "ACTIVE",
      },
      include: {
        workerProfile: {
          include: {
            services: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!worker || !worker.workerProfile) {
      res.status(404).json({
        success: false,
        message: "Worker not found",
      });
      return;
    }

    const matchingService = worker.workerProfile.services.find(
      (service) => service.categoryId === repairRequest.categoryId
    );

    if (!matchingService) {
      res.status(400).json({
        success: false,
        message: "Worker does not provide this service",
      });
      return;
    }

    if (worker.workerProfile.availability !== "AVAILABLE") {
      res.status(400).json({
        success: false,
        message: "Worker is currently not available",
      });
      return;
    }

    const existingAssignment = await prisma.jobAssignment.findFirst({
      where: {
        requestId,
        workerId,
      },
    });

    if (existingAssignment) {
      res.status(409).json({
        success: false,
        message: "Worker is already assigned to this request",
      });
      return;
    }

    const assignment = await prisma.jobAssignment.create({
      data: {
        requestId,
        workerId,
        status: "PENDING",
      },
    });

    await prisma.repairRequest.update({
      where: {
        id: requestId,
      },
      data: {
        status: "ASSIGNED",

        statusHistory: {
          create: {
            status: "ASSIGNED",
            note: `Repair request assigned to worker ${worker.name}`,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Worker assigned successfully",
      data: {
        assignment,
        worker: {
          id: worker.id,
          name: worker.name,
          email: worker.email,
        },
      },
    });
  } catch (error) {
    console.error("Assign worker error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};