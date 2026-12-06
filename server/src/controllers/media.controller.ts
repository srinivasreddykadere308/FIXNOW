
import type { Response } from "express";
import { v2 as cloudinary } from "cloudinary";
import prisma from "../config/prisma";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";

export const uploadRepairRequestMedia = async (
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
        message: "Only customers can upload repair media",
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

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select an image or video",
      });
      return;
    }

    const repairRequest = await prisma.repairRequest.findFirst({
      where: {
        id: requestId,
        customerId: req.user.userId,
      },
      select: {
        id: true,
      },
    });

    if (!repairRequest) {
      res.status(404).json({
        success: false,
        message: "Repair request not found or does not belong to you",
      });
      return;
    }

    const isImage = req.file.mimetype.startsWith("image/");
    const isVideo = req.file.mimetype.startsWith("video/");

    if (!isImage && !isVideo) {
      res.status(400).json({
        success: false,
        message: "Only images and videos are supported",
      });
      return;
    }

    const uploadResult = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "fixnow/repair-media",
          resource_type: isImage ? "image" : "video",
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary returned no upload result"));
            return;
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );

      stream.end(req.file!.buffer);
    });

    const media = await prisma.requestMedia.create({
      data: {
        requestId: repairRequest.id,
        type: isImage ? "IMAGE" : "VIDEO",
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Media uploaded successfully",
      data: media,
    });
  } catch (error) {
    console.error("Repair media upload error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to upload media. Please try again.",
    });
  }
};
