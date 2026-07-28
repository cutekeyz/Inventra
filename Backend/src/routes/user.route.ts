import { Router } from "express";
import { Role } from "@prisma/client";
import { getEngineers } from "../controller/user.controller.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.middleware.js";

const router = Router();

// GET /api/users/engineers - List engineers for transfer receiver selection
router.get(
  "/engineers",
  authenticateToken,
  authorizeRoles(Role.MANAGER, Role.ADMIN),
  getEngineers
);

export default router;
