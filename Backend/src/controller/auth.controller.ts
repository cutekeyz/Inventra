import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest,  } from "../middleware/auth.middleware.js";
import { Role } from "@prisma/client";
import { JWT_SECRET } from "../config/env.js";


const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// POST /api/auth/register
export const register = async (req: Request, res: Response): Promise<void> => {
  try {

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Ensures valid structure, including '@'
    const passwordMinLength = 8;
    const hasUpperCase = /[A-Z]/;
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
    const { fullName, email, password, role, location } = req.body;

    
   if (!fullName || !email || !password || !role || !location) {
  res.status(400).json({ error: "All fields (fullName, email, password, role, location) are required." });
  return;
}


  if (!emailRegex.test(email)) {
  res.status(400).json({ error: "Invalid email address format." });
  return;
}


if (password.length <= passwordMinLength) {
  res.status(400).json({ error: "Password must be greater than 8 characters." });
  return;
}

  if (!hasUpperCase.test(password)) {
  res.status(400).json({ error: "Password must contain at least one uppercase letter." });
  return;
}

  if (!hasSpecialChar.test(password)) {
  res.status(400).json({ error: "Password must contain at least one special character." });
  return;
}

    
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({ error: "User with this email already exists" });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        role: role ? (role as Role) : Role.ENGINEER,
        location: location || (role === Role.MANAGER ? "Lagos HQ" : "Lagos HQ"),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        location: true,
        createdAt: true,
      },
    });

    // Generate token
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );

    res.status(201).json({
      message: "User registered successfully",
      user: newUser,
      token,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Register Error:", errorMessage);
    res.status(500).json({ error: "Internal server error during registration" });
  }
};

// POST /api/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        location: user.location,
      },
      token,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Login Error:", errorMessage);
    res.status(500).json({ error: "Internal server error during login" });
  }
};

// GET /api/auth/me
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthenticated" });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        location: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("GetMe Error:", errorMessage);
    res.status(500).json({ error: "Internal server error fetching profile" });
  }
};