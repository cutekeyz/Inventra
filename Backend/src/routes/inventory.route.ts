import { Router } from "express";
import { Role } from "@prisma/client";
import {
  getInventoryItems,
  createInventoryItem,
  getInventoryItemById,
  updateInventoryItem,
  lookupItemForTransfer,
  getTransferHistory,
  dispatchStockTransfer,
  updateTransferStatus,
} from "../controller/inventory.controller.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

// --- STOCK TRANSFERS (static routes before /:id) ---

// GET /api/inventory/transfers/history
router.get("/transfers/history", getTransferHistory);

// GET /api/inventory/transfers/preview/:itemId - Lookup item by ID for transfer form
router.get("/transfers/preview/:itemId", lookupItemForTransfer);

// POST /api/inventory/transfers - Manager dispatches items to an Engineer
router.post(
  "/transfers",
  authorizeRoles(Role.MANAGER, Role.ADMIN),
  dispatchStockTransfer
);

// PATCH /api/inventory/transfers/:id/status - Engineer accepts or cancels transfer
router.patch(
  "/transfers/:id/status",
  authorizeRoles(Role.ENGINEER, Role.MANAGER, Role.ADMIN),
  updateTransferStatus
);

// --- INVENTORY MANAGEMENT ---

// GET /api/inventory
router.get("/", getInventoryItems);

// POST /api/inventory/createInventoryItem
router.post("/createInventoryItem", createInventoryItem);

// GET /api/inventory/:id
router.get("/:id", getInventoryItemById);

// PATCH /api/inventory/:id
router.patch("/:id", updateInventoryItem);

export default router;
