import { Router } from "express";

const router = Router();

// GET /api/users - List all users (Engineers, Managers, Admins)
router.get("/", (req, res) => {
  res.json({ message: "Fetch all users" });
});

// GET /api/users/:id - Fetch single user profile
router.get("/:id", (req, res) => {
  res.json({ message: `Fetch user with ID: ${req.params.id}` });
});

// PATCH /api/users/:id/role - Update user role or assigned location
router.patch("/:id/role", (req, res) => {
  res.json({ message: `Update user role for ID: ${req.params.id}` });
});

export default router;