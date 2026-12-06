import { Router } from "express";

import {
  createAddress,
  getMyAddresses,
} from "../controllers/address.controller";

import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, createAddress);

router.get("/", authenticate, getMyAddresses);

export default router;