import { Response } from "express";
import { Role } from "@prisma/client";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";

// GET /api/users/engineers - List engineers available as transfer receivers
export const getEngineers = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const engineers = await prisma.user.findMany({
      where: { role: Role.ENGINEER },
      select: {
        id: true,
        fullName: true,
        email: true,
        location: true,
      },
      orderBy: { fullName: "asc" },
    });

    res.status(200).json({ engineers });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Get Engineers Error:", errorMessage);
    res.status(500).json({ error: "Failed to fetch engineers" });
  }
};
