import { Response } from "express";
import prisma from "../config/prisma";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export const getMyAssignedJobs = async (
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

    if (req.user.role !== "WORKER") {
      res.status(403).json({
        success: false,
        message: "Only workers can view assigned jobs",
      });
      return;
    }

    const jobs = await prisma.jobAssignment.findMany({
      where: {
        workerId: req.user.userId,
      },
      orderBy: {
        assignedAt: "desc",
      },
      include: {
        request: {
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
        },
      },
    });
    

    res.status(200).json({
      success: true,
      data: jobs,
    });
  } catch (error) {
    console.error("Get worker jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const acceptJob = async (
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

    if (req.user.role !== "WORKER") {
      res.status(403).json({
        success: false,
        message: "Only workers can accept jobs",
      });
      return;
    }

    const assignmentId = Number(req.params.id);

    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid assignment ID",
      });
      return;
    }

    const assignment = await prisma.jobAssignment.findFirst({
      where: {
        id: assignmentId,
        workerId: req.user.userId,
      },
      include: {
        request: true,
      },
    });

    if (!assignment) {
      res.status(404).json({
        success: false,
        message: "Job assignment not found",
      });
      return;
    }

    if (assignment.status !== "PENDING") {
      res.status(400).json({
        success: false,
        message: "Only pending jobs can be accepted",
      });
      return;
    }

    const updatedAssignment = await prisma.jobAssignment.update({
      where: {
        id: assignmentId,
      },
      data: {
        status: "ACCEPTED",
        acceptedAt: new Date(),
      },
    });

    await prisma.repairRequest.update({
      where: {
        id: assignment.requestId,
      },
      data: {
        status: "ACCEPTED",
        statusHistory: {
          create: {
            status: "ACCEPTED",
            note: "Worker accepted the repair request",
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Job accepted successfully",
      data: updatedAssignment,
    });
  } catch (error) {
    console.error("Accept worker job error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const startJob = async (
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

    if (req.user.role !== "WORKER") {
      res.status(403).json({
        success: false,
        message: "Only workers can start jobs",
      });
      return;
    }

    const assignmentId = Number(req.params.id);

    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid assignment ID",
      });
      return;
    }

    const assignment = await prisma.jobAssignment.findFirst({
      where: {
        id: assignmentId,
        workerId: req.user.userId,
      },
      include: {
        request: true,
      },
    });

    if (!assignment) {
      res.status(404).json({
        success: false,
        message: "Job assignment not found",
      });
      return;
    }

    if (assignment.status !== "ACCEPTED") {
      res.status(400).json({
        success: false,
        message: "Only accepted jobs can be started",
      });
      return;
    }

    await prisma.jobAssignment.update({
      where: {
        id: assignmentId,
      },
      data: {
        status: "ACCEPTED",
      },
    });

    const updatedRequest = await prisma.repairRequest.update({
      where: {
        id: assignment.requestId,
      },
      data: {
        status: "IN_PROGRESS",
        statusHistory: {
          create: {
            status: "IN_PROGRESS",
            note: "Worker started the repair",
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Repair started successfully",
      data: updatedRequest,
    });
  } catch (error) {
    console.error("Start worker job error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const completeJob = async (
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

    if (req.user.role !== "WORKER") {
      res.status(403).json({
        success: false,
        message: "Only workers can complete jobs",
      });
      return;
    }

    const assignmentId = Number(req.params.id);

    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid assignment ID",
      });
      return;
    }

    const assignment = await prisma.jobAssignment.findFirst({
      where: {
        id: assignmentId,
        workerId: req.user.userId,
      },
      include: {
        request: true,
      },
    });

    if (!assignment) {
      res.status(404).json({
        success: false,
        message: "Job assignment not found",
      });
      return;
    }

    if (assignment.status !== "ACCEPTED") {
      res.status(400).json({
        success: false,
        message: "Only accepted jobs can be completed",
      });
      return;
    }

    const updatedAssignment = await prisma.jobAssignment.update({
      where: {
        id: assignmentId,
      },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    const updatedRequest = await prisma.repairRequest.update({
      where: {
        id: assignment.requestId,
      },
      data: {
        status: "COMPLETED",
        statusHistory: {
          create: {
            status: "COMPLETED",
            note: "Worker completed the repair",
          },
        },
      },
    });

    await prisma.workerProfile.update({
      where: {
        userId: req.user.userId,
      },
      data: {
        availability: "AVAILABLE",
      },
    });

    res.status(200).json({
      success: true,
      message: "Repair completed successfully",
      data: {
        assignment: updatedAssignment,
        request: updatedRequest,
      },
    });
  } catch (error) {
    console.error("Complete worker job error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};