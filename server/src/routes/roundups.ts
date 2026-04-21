import { Router, Response } from "express";
import mongoose from "mongoose";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import Transaction from "../models/Transaction";
import RoundUp from "../models/RoundUp";
import PortfolioAllocation from "../models/PortfolioAllocation";

const router = Router();

/**
 * POST /api/roundups/execute
 * Group all un-invested round-ups into a batch, mark them as invested,
 * and record the allocation split from the user's portfolio settings.
 */
router.post(
  "/execute",
  protect,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = new mongoose.Types.ObjectId(req.user!.id);

      // Find all un-invested transactions
      const pending = await Transaction.find({
        userId,
        invested: false,
      }).lean();

      if (pending.length === 0) {
        res.status(400).json({
          success: false,
          message: "No pending round-ups to invest",
        });
        return;
      }

      const totalAmount = pending.reduce((sum, t) => sum + t.roundUp, 0);

      // Get user's allocation (or default)
      let allocation = await PortfolioAllocation.findOne({ userId }).lean();
      if (!allocation) {
        allocation = { stocks: 50, gold: 30, crypto: 20 } as any;
      }

      // Create round-up batch
      const batch = await RoundUp.create({
        userId,
        totalAmount: Math.round(totalAmount * 100) / 100,
        transactionIds: pending.map((t) => t._id),
        allocation: {
          stocks: allocation.stocks,
          gold: allocation.gold,
          crypto: allocation.crypto,
        },
        investedAt: new Date(),
        status: "invested",
      });

      // Mark transactions as invested
      await Transaction.updateMany(
        { _id: { $in: pending.map((t) => t._id) } },
        { $set: { invested: true } }
      );

      res.json({
        success: true,
        message: `Invested ₹${batch.totalAmount.toFixed(2)} from ${pending.length} round-ups`,
        data: {
          batch: {
            id: batch._id,
            totalAmount: batch.totalAmount,
            transactionCount: pending.length,
            allocation: batch.allocation,
            investedAt: batch.investedAt,
          },
        },
      });
    } catch (error) {
      console.error("Execute round-ups error:", error);
      res.status(500).json({
        success: false,
        message: "Server error executing round-ups",
      });
    }
  }
);

export default router;
