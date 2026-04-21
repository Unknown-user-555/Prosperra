import { Router, Response } from "express";
import mongoose from "mongoose";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import Transaction, { computeRoundUp } from "../models/Transaction";

const router = Router();

/**
 * GET /api/transactions
 * Paginated transaction list with optional filters.
 * Query: page, limit, category, from, to
 */
router.get("/", protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.id);
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * limit;

    const filter: any = { userId };

    if (req.query.category && req.query.category !== "all") {
      filter.category = req.query.category;
    }
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = new Date(req.query.from as string);
      if (req.query.to) filter.date.$lte = new Date(req.query.to as string);
    }

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ date: -1 }).skip(skip).limit(limit).lean(),
      Transaction.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({ success: false, message: "Server error fetching transactions" });
  }
});

/**
 * POST /api/transactions
 * Create a manual transaction. Server computes round-up.
 * Body: { merchant, category, amount, date? }
 */
router.post("/", protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.id);
    const { merchant, category, amount, date } = req.body;

    if (!merchant || !amount) {
      res.status(400).json({
        success: false,
        message: "merchant and amount are required",
      });
      return;
    }

    if (amount <= 0) {
      res.status(400).json({
        success: false,
        message: "Amount must be positive",
      });
      return;
    }

    const { roundedTo, roundUp } = computeRoundUp(amount);

    const txn = await Transaction.create({
      userId,
      merchant,
      category: category || "other",
      amount,
      roundedTo,
      roundUp,
      date: date ? new Date(date) : new Date(),
      source: "manual",
      invested: false,
    });

    res.status(201).json({
      success: true,
      message: "Transaction created",
      data: { transaction: txn },
    });
  } catch (error: any) {
    if (error.name === "ValidationError") {
      res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((e: any) => e.message).join(". "),
      });
      return;
    }
    console.error("Create transaction error:", error);
    res.status(500).json({ success: false, message: "Server error creating transaction" });
  }
});

export default router;
