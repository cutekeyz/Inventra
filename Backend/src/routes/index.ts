import { Router } from "express";
import authRoutes from "./auth.route.js";
import userRoutes from "./user.route.js";
import inventoryRoutes from "./inventory.route.js";

const rootRouter = Router();

rootRouter.use("/auth", authRoutes);
rootRouter.use("/users", userRoutes);
rootRouter.use("/inventory", inventoryRoutes);

export default rootRouter;