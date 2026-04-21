import { Router, Response } from "express";
import mongoose from "mongoose";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import PortfolioAllocation from "../models/PortfolioAllocation";
import RoundUp from "../models/RoundUp";

const router = Router();

/**
 * GET /api/portfolio
 * Returns the user's allocation + investment history.
 */
router.get("/", protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.id);

    // Get or create allocation
    let allocation = await PortfolioAllocation.findOne({ userId }).lean();
    if (!allocation) {
      allocation = {
        stocks: 50,
        gold: 30,
        crypto: 20,
      } as any;
    }

    // Investment history
    const batches = await RoundUp.find({ userId })
      .sort({ investedAt: -1 })
      .lean();

    const totalInvested = batches.reduce((s, b) => s + b.totalAmount, 0);

    // Breakdown by asset
    let stocksInvested = 0,
      goldInvested = 0,
      cryptoInvested = 0;
    batches.forEach((b) => {
      stocksInvested += (b.totalAmount * b.allocation.stocks) / 100;
      goldInvested += (b.totalAmount * b.allocation.gold) / 100;
      cryptoInvested += (b.totalAmount * b.allocation.crypto) / 100;
    });

    res.json({
      success: true,
      data: {
        allocation: {
          stocks: allocation.stocks,
          gold: allocation.gold,
          crypto: allocation.crypto,
        },
        portfolio: {
          totalInvested: Math.round(totalInvested * 100) / 100,
          stocksInvested: Math.round(stocksInvested * 100) / 100,
          goldInvested: Math.round(goldInvested * 100) / 100,
          cryptoInvested: Math.round(cryptoInvested * 100) / 100,
        },
        history: batches.map((b) => ({
          id: b._id,
          totalAmount: b.totalAmount,
          allocation: b.allocation,
          investedAt: b.investedAt,
          transactionCount: b.transactionIds.length,
          status: b.status,
        })),
      },
    });
  } catch (error) {
    console.error("Portfolio error:", error);
    res.status(500).json({ success: false, message: "Server error loading portfolio" });
  }
});

/**
 * POST /api/portfolio/allocation
 * Update the user's allocation split. Must sum to 100.
 * Body: { stocks, gold, crypto }
 */
router.post(
  "/allocation",
  protect,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = new mongoose.Types.ObjectId(req.user!.id);
      const { stocks, gold, crypto } = req.body;

      if (stocks == null || gold == null || crypto == null) {
        res.status(400).json({
          success: false,
          message: "stocks, gold, and crypto are required",
        });
        return;
      }

      const sum = Number(stocks) + Number(gold) + Number(crypto);
      if (Math.abs(sum - 100) > 0.01) {
        res.status(400).json({
          success: false,
          message: `Allocations must sum to 100, got ${sum}`,
        });
        return;
      }

      const allocation = await PortfolioAllocation.findOneAndUpdate(
        { userId },
        { stocks: Number(stocks), gold: Number(gold), crypto: Number(crypto) },
        { new: true, upsert: true, runValidators: true }
      );

      res.json({
        success: true,
        message: "Allocation updated",
        data: {
          allocation: {
            stocks: allocation.stocks,
            gold: allocation.gold,
            crypto: allocation.crypto,
          },
        },
      });
    } catch (error: any) {
      console.error("Allocation update error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Server error updating allocation",
      });
    }
  }
);

export default router;
