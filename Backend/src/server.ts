/// <reference types="node" />
import dotenv from 'dotenv';
import express from 'express';
import { connectDB, disconnectDB } from './config/db.js';
import routes from "./routes/index.js";
import cors from "cors";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Connect to PostgreSQL via Prisma
connectDB();

app.use(express.json());
app.use(cors());
app.use("/api", routes);

// Store the returned HTTP server instance so process handlers can close it
const server = app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});

// Graceful Shutdown & Error Handlers
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await disconnectDB();
  process.exit(1);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});