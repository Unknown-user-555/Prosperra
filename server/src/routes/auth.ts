import { Router, Request, Response } from "express";
import User from "../models/User";
import { generateToken } from "../utils/generateToken";
import { protect, AuthRequest } from "../middleware/authMiddleware";

const router = Router();

/**
 * POST /api/auth/signup
 * Register a new user account.
 *
 * Body: { name, email, phone, password }
 * Returns: { success, message, data: { token, user } }
 */
router.post("/signup", async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      res.status(400).json({
        success: false,
        message: "All fields are required: name, email, phone, password",
      });
      return;
    }

    // Enforce strong password policy
    const passwordErrors: string[] = [];
    if (password.length < 8) passwordErrors.push("at least 8 characters");
    if (!/[A-Z]/.test(password)) passwordErrors.push("an uppercase letter");
    if (!/[a-z]/.test(password)) passwordErrors.push("a lowercase letter");
    if (!/[0-9]/.test(password)) passwordErrors.push("a number");
    if (!/[^A-Za-z0-9]/.test(password)) passwordErrors.push("a special symbol");

    if (passwordErrors.length > 0) {
      res.status(400).json({
        success: false,
        message: `Password must contain ${passwordErrors.join(", ")}`,
      });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    // Create new user (password hashed via pre-save hook)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
    });

    // Generate JWT
    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      },
    });
  } catch (error: any) {
    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(
        (err: any) => err.message
      );
      res.status(400).json({
        success: false,
        message: messages.join(". "),
      });
      return;
    }

    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during signup",
    });
  }
});

/**
 * POST /api/auth/login
 * Authenticate a user and return a JWT.
 *
 * Body: { email, password }
 * Returns: { success, message, data: { token, user } }
 */
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    // Compare passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    // Generate JWT
    const token = generateToken(user._id.toString());

    res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
});

/**
 * GET /api/auth/me
 * Get the currently authenticated user's profile.
 * Requires Bearer token.
 */
router.get(
  "/me",
  protect,
  async (req: AuthRequest, res: Response): Promise<void> => {
    res.json({
      success: true,
      data: {
        user: req.user,
      },
    });
  }
);

export default router;
