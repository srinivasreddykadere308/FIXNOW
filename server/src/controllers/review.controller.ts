import { Response } from "express";
import prisma from "../config/prisma";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { createReviewSchema } from "../validators/review.validator";

export const createReview = async (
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
        message: "Only customers can submit reviews",
      });
      return;
    }

    const parsed = createReviewSchema.safeParse({
      requestId: Number(req.body.requestId),
      rating: Number(req.body.rating),
      comment: req.body.comment,
    });

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const { requestId, rating, comment } = parsed.data;

    const repairRequest = await prisma.repairRequest.findFirst({
      where: {
        id: requestId,
        customerId: req.user.userId,
      },
      include: {
        assignments: {
          where: {
            status: "COMPLETED",
          },
          orderBy: {
            completedAt: "desc",
          },
          take: 1,
        },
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

    if (repairRequest.status !== "COMPLETED") {
      res.status(400).json({
        success: false,
        message: "You can review only completed repairs",
      });
      return;
    }

    if (repairRequest.review) {
      res.status(409).json({
        success: false,
        message: "Review already submitted for this repair",
      });
      return;
    }

    const completedAssignment = repairRequest.assignments[0];

    if (!completedAssignment) {
      res.status(400).json({
        success: false,
        message: "Completed worker assignment not found",
      });
      return;
    }

    const review = await prisma.review.create({
      data: {
        requestId,
        customerId: req.user.userId,
        workerId: completedAssignment.workerId,
        rating,
        comment,
      },
    });

    const workerReviews = await prisma.review.findMany({
      where: {
        workerId: completedAssignment.workerId,
      },
      select: {
        rating: true,
      },
    });

    const totalRating = workerReviews.reduce(
      (sum, item) => sum + item.rating,
      0
    );

    const averageRating =
      workerReviews.length > 0
        ? totalRating / workerReviews.length
        : 0;

    await prisma.workerProfile.update({
      where: {
        userId: completedAssignment.workerId,
      },
      data: {
        rating: averageRating,
      },
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    console.error("Create review error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};