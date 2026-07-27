import { Response } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { TransferStatus, Role } from "@prisma/client";

// Local Action Type definition matching stock logs
export type ActionType = "CREATED" | "ADJUSTED" | "TRANSFERRED_OUT" | "TRANSFERRED_IN";

// --- INVENTORY MANAGEMENT ---

// GET /api/inventory - List stock items
export const getInventoryItems = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { location, search } = req.query;

    const whereClause: any = {};

    if (location && typeof location === "string") {
      whereClause.location = location;
    }

    if (search && typeof search === "string") {
      whereClause.OR = [
        { machineModel: { contains: search, mode: "insensitive" } },
        { partNumber: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const items = await prisma.inventoryItem.findMany({
      where: whereClause,
      include: {
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    res.status(200).json({ items });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Get Inventory Error:", errorMessage);
    res.status(500).json({ error: "Failed to fetch inventory items" });
  }
};

// POST /api/inventory - Create a new inventory item
// export const createInventoryItem = async (
//   req: AuthenticatedRequest,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { machineModel, partCode, partNumber, sparePart, description, quantity, location } = req.body;
//     const createdById = req.user?.userId;

//     if (!machineModel || !partNumber || quantity === undefined || !createdById) {
//       res.status(400).json({
//         error: "machineModel, partNumber, and quantity are required fields",
//       });
//       return;
//     }

//     const parsedQuantity = parseInt(quantity, 10);
//     if (isNaN(parsedQuantity) || parsedQuantity < 0) {
//       res.status(400).json({ error: "Quantity must be a non-negative integer" });
//       return;
//     }

//     const targetLocation = location || "Lagos HQ";

//     const existingItem = await prisma.inventoryItem.findUnique({
//       where: { partNumber: String(partNumber) },
//     });

//     if (existingItem) {
//       res.status(409).json({
//         error: `An inventory item with part number '${partNumber}' already exists`,
//       });
//       return;
//     }

//     const result = await prisma.$transaction(async (tx) => {
//       const item = await tx.inventoryItem.create({
//         data: {
//           machineModel,
//           partCode: partCode || "",
//           partNumber,
//           sparePart: sparePart || "",
//           description: description || "",
//           quantity: parsedQuantity,
//           location: targetLocation,
//           createdById,
//         },
//       });

//       await tx.stockLog.create({
//         data: {
//           itemId: item.id,
//           userId: createdById,
//           action: "CREATED",
//           quantity: parsedQuantity,
//           notes: "Initial inventory creation",
//         },
//       });

//       return item;
//     });

//     res.status(201).json({
//       message: "Inventory item created successfully",
//       item: result,
//     });
//   } catch (error) {
//     const errorMessage = error instanceof Error ? error.message : String(error);
//     console.error("Create Inventory Item Error:", errorMessage);
//     res.status(500).json({ error: "Failed to create inventory item" });
//   }
// };


import { Prisma } from "@prisma/client";

export const createInventoryItem = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { machineModel, partCode, partNumber, sparePart, description, quantity, location } = req.body;
    const createdById = req.user?.userId;

    if (!machineModel || !partNumber || quantity === undefined || !createdById) {
      res.status(400).json({
        error: "machineModel, partNumber, and quantity are required fields",
      });
      return;
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity) || parsedQuantity < 0) {
      res.status(400).json({ error: "Quantity must be a non-negative integer" });
      return;
    }

    // Clean whitespace and standardize partNumber
    const sanitizedPartNumber = String(partNumber).trim();
    const targetLocation = (location && String(location).trim()) || "Lagos HQ";

    // 1. Check with trimmed part number
    const existingItem = await prisma.inventoryItem.findFirst({
      where: {
        partNumber: {
          equals: sanitizedPartNumber,
          mode: "insensitive", // Prevents duplicates due to uppercase/lowercase mismatch
        },
      },
    });

    if (existingItem) {
      res.status(409).json({
        error: `An inventory item with part number '${sanitizedPartNumber}' already exists`,
      });
      return;
    }

    // 2. Wrap creation in transaction & catch database-level unique violations
    const result = await prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.create({
        data: {
          machineModel: String(machineModel).trim(),
          partCode: partCode ? String(partCode).trim() : "",
          partNumber: sanitizedPartNumber,
          sparePart: sparePart ? String(sparePart).trim() : "",
          description: description ? String(description).trim() : "",
          quantity: parsedQuantity,
          location: targetLocation,
          createdById,
        },  select: {
        createdById: true,
        machineModel: true,
        partCode: true,
        partNumber: true,
        sparePart: true,
        description: true,
        quantity: true,
        location: true,
        createdAt: true
      },
      });

      await tx.stockLog.create({
        data: {
          itemId: item.createdById,
          userId: createdById,
          action: "CREATED",
          quantity: parsedQuantity,
          notes: "Initial inventory creation",
        },
      });

      return item;
    });

    res.status(201).json({
      message: "Inventory item created successfully",
      item: result,
    });
  } catch (error) {
    // 3. Catch Prisma's P2002 error (Unique constraint failed)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        error: `An inventory item with part number '${req.body.partNumber}' already exists`,
      });
      return;
    }

    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Create Inventory Item Error:", errorMessage);
    res.status(500).json({ error: "Failed to create inventory item" });
  }
};

// GET /api/inventory/:id - Fetch item details with logs
export const getInventoryItemById = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const itemId = String(req.params.id);

    const item = await prisma.inventoryItem.findUnique({
      where: { id: itemId },
      include: {
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
        logs: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, role: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!item) {
      res.status(404).json({ error: "Inventory item not found" });
      return;
    }

    res.status(200).json({ item });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Get Inventory Item Error:", errorMessage);
    res.status(500).json({ error: "Failed to fetch item details" });
  }
};

// PATCH /api/inventory/:id - Update stock quantity or details
export const updateInventoryItem = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const itemId = String(req.params.id);
    const { machineModel, description, quantity, location } = req.body;

    const existingItem = await prisma.inventoryItem.findUnique({ where: { id: itemId } });
    if (!existingItem) {
      res.status(404).json({ error: "Inventory item not found" });
      return;
    }

    const updateData: any = {};
    if (machineModel) updateData.machineModel = machineModel;
    if (description !== undefined) updateData.description = description;
    if (location) updateData.location = location;

    let quantityChange = 0;
    if (quantity !== undefined) {
      const newQuantity = parseInt(quantity, 10);
      if (isNaN(newQuantity) || newQuantity < 0) {
        res.status(400).json({ error: "Quantity must be a non-negative integer" });
        return;
      }
      quantityChange = newQuantity - existingItem.quantity;
      updateData.quantity = newQuantity;
    }

    const updatedItem = await prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.update({
        where: { id: itemId },
        data: updateData,
      });

      if (quantityChange !== 0 && req.user?.userId) {
        await tx.stockLog.create({
          data: {
            itemId: item.id,
            userId: req.user.userId,
            action: "ADJUSTED",
            quantity: quantityChange,
            notes: `Quantity manually updated from ${existingItem.quantity} to ${item.quantity}`,
          },
        });
      }

      return item;
    });

    res.status(200).json({
      message: "Inventory item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Update Inventory Item Error:", errorMessage);
    res.status(500).json({ error: "Failed to update inventory item" });
  }
};

// --- STOCK TRANSFERS ---

// GET /api/inventory/transfers/history - View pending/completed transfers
export const getTransferHistory = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.query;

    const whereClause: any = {};
    if (status && typeof status === "string") {
      whereClause.status = status as TransferStatus;
    }

    if (req.user?.role === Role.ENGINEER) {
      whereClause.receiverId = req.user.userId;
    } else if (req.user?.role === Role.MANAGER) {
      whereClause.OR = [
        { senderId: req.user.userId },
        { receiverId: req.user.userId },
      ];
    }

    const transfers = await prisma.stockTransfer.findMany({
      where: whereClause,
      include: {
        item: { select: { id: true, machineModel: true, partNumber: true, location: true } },
        sender: { select: { id: true, fullName: true, email: true, role: true } },
        receiver: { select: { id: true, fullName: true, email: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ transfers });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Get Transfer History Error:", errorMessage);
    res.status(500).json({ error: "Failed to fetch transfer history" });
  }
};

// POST /api/inventory/transfers - Manager dispatches items to an Engineer
export const dispatchStockTransfer = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { itemId, receiverId, quantity } = req.body;
    const senderId = req.user?.userId;

    if (!itemId || !receiverId || !quantity) {
      res.status(400).json({ error: "itemId, receiverId, and quantity are required" });
      return;
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
      res.status(400).json({ error: "Quantity must be a positive integer" });
      return;
    }

    if (!senderId) {
      res.status(401).json({ error: "Unauthenticated sender" });
      return;
    }

    const item = await prisma.inventoryItem.findUnique({ where: { id: String(itemId) } });
    if (!item) {
      res.status(404).json({ error: "Inventory item not found" });
      return;
    }

    if (item.quantity < parsedQuantity) {
      res.status(400).json({
        error: `Insufficient stock. Available: ${item.quantity}, Requested: ${parsedQuantity}`,
      });
      return;
    }

    const receiver = await prisma.user.findUnique({ where: { id: String(receiverId) } });
    if (!receiver) {
      res.status(404).json({ error: "Receiver user not found" });
      return;
    }

    const now = new Date();

    const transfer = await prisma.$transaction(async (tx) => {
      await tx.inventoryItem.update({
        where: { id: String(itemId) },
        data: { quantity: { decrement: parsedQuantity } },
      });

      const newTransfer = await tx.stockTransfer.create({
        data: {
          itemId: String(itemId),
          senderId,
          receiverId: String(receiverId),
          quantity: parsedQuantity,
          status: TransferStatus.DISPATCHED,
          toLocation: receiver.location,
          dispatchedAt: now,
        },
      });

      await tx.stockLog.create({
        data: {
          itemId: String(itemId),
          userId: senderId,
          action: "TRANSFERRED_OUT",
          quantity: -parsedQuantity,
          notes: `Dispatched to ${receiver.fullName} (${receiver.email}). Transfer ID: ${newTransfer.id}`,
        },
      });

      return newTransfer;
    });

    res.status(201).json({
      message: "Stock transfer dispatched successfully",
      transfer,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Dispatch Transfer Error:", errorMessage);
    res.status(500).json({ error: "Failed to dispatch stock transfer" });
  }
};

// PATCH /api/inventory/transfers/:id/status - Engineer accepts or cancels transfer
export const updateTransferStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const transferId = String(req.params.id);
    const { status } = req.body;

    if (!status || !Object.values(TransferStatus).includes(status)) {
      res.status(400).json({
        error: `Invalid status. Valid values: ${Object.values(TransferStatus).join(", ")}`,
      });
      return;
    }

    const transfer = await prisma.stockTransfer.findUnique({
      where: { id: transferId },
      include: { item: true, receiver: true },
    });

    if (!transfer) {
      res.status(404).json({ error: "Transfer record not found" });
      return;
    }

    if (transfer.status !== TransferStatus.PENDING && transfer.status !== TransferStatus.DISPATCHED) {
      res.status(400).json({
        error: `Transfer is already marked as ${transfer.status}`,
      });
      return;
    }

    const now = new Date();

    const updatedTransfer = await prisma.$transaction(async (tx) => {
      if (status === TransferStatus.RECEIVED) {
        const destLocation = transfer.receiver.location;

        const destItem = await tx.inventoryItem.upsert({
          where: {
            partNumber: transfer.item.partNumber,
          },
          update: {
            quantity: { increment: transfer.quantity },
            location: destLocation,
          },
          create: {
            machineModel: transfer.item.machineModel,
            partCode: transfer.item.partCode,
            partNumber: transfer.item.partNumber,
            sparePart: transfer.item.sparePart,
            description: transfer.item.description,
            quantity: transfer.quantity,
            location: destLocation,
            createdById: transfer.receiverId,
          },
        });

        await tx.stockLog.create({
          data: {
            itemId: destItem.id,
            userId: transfer.receiverId,
            action: "TRANSFERRED_IN",
            quantity: transfer.quantity,
            notes: `Received transfer ID: ${transfer.id}`,
          },
        });
      } else if (status === TransferStatus.CANCELLED) {
        await tx.inventoryItem.update({
          where: { id: transfer.itemId },
          data: { quantity: { increment: transfer.quantity } },
        });

        if (req.user?.userId) {
          await tx.stockLog.create({
            data: {
              itemId: transfer.itemId,
              userId: req.user.userId,
              action: "ADJUSTED",
              quantity: transfer.quantity,
              notes: `Stock restored from cancelled transfer ID: ${transfer.id}`,
            },
          });
        }
      }

      return await tx.stockTransfer.update({
        where: { id: transferId },
        data: {
          status,
          ...(status === TransferStatus.RECEIVED ? { receivedAt: now } : {}),
        },
      });
    });

    res.status(200).json({
      message: `Transfer updated to ${status}`,
      transfer: updatedTransfer,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Update Transfer Status Error:", errorMessage);
    res.status(500).json({ error: "Failed to update transfer status" });
  }
};