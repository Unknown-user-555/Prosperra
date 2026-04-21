import { Router, Response } from "express";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import Transaction from "../models/Transaction";
import RoundUp from "../models/RoundUp";

const router = Router();

/**
 * GET /api/me/dashboard
 * Returns aggregated dashboard data for the authenticated user.
 */
router.get("/", protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    // Total spent
    const spentAgg = await Transaction.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: null, total: { $sum: "$amount" }, totalRoundUp: { $sum: "$roundUp" }, count: { $sum: 1 } } },
    ]);

    // Need to convert userId string to ObjectId for aggregation
    const mongoose = await import("mongoose");
    const userObjId = new mongoose.Types.ObjectId(userId);

    const spentResult = await Transaction.aggregate([
      { $match: { userId: userObjId } },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: "$amount" },
          totalRoundUps: { $sum: "$roundUp" },
          txnCount: { $sum: 1 },
        },
      },
    ]);

    const totals = spentResult[0] || { totalSpent: 0, totalRoundUps: 0, txnCount: 0 };

    // Total invested (from executed round-up batches)
    const investedResult = await RoundUp.aggregate([
      { $match: { userId: userObjId, status: "invested" } },
      { $group: { _id: null, totalInvested: { $sum: "$totalAmount" } } },
    ]);
    const totalInvested = investedResult[0]?.totalInvested || 0;

    // Pending round-ups (not yet invested)
    const pendingResult = await Transaction.aggregate([
      { $match: { userId: userObjId, invested: false } },
      { $group: { _id: null, pendingAmount: { $sum: "$roundUp" }, count: { $sum: 1 } } },
    ]);
    const pending = pendingResult[0] || { pendingAmount: 0, count: 0 };

    // Spending by category
    const categoryAgg = await Transaction.aggregate([
      { $match: { userId: userObjId } },
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);

    // Spending by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyAgg = await Transaction.aggregate([
      { $match: { userId: userObjId, date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          spent: { $sum: "$amount" },
          roundUps: { $sum: "$roundUp" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Recent transactions
    const recentTxns = await Transaction.find({ userId: userObjId })
      .sort({ date: -1 })
      .limit(5)
      .lean();

    res.json({
      success: true,
      data: {
        summary: {
          totalSpent: Math.round(totals.totalSpent * 100) / 100,
          totalRoundUps: Math.round(totals.totalRoundUps * 100) / 100,
          totalInvested: Math.round(totalInvested * 100) / 100,
          pendingRoundUps: Math.round(pending.pendingAmount * 100) / 100,
          pendingCount: pending.count,
          transactionCount: totals.txnCount,
        },
        spendingByCategory: categoryAgg.map((c) => ({
          category: c._id,
          total: Math.round(c.total * 100) / 100,
          count: c.count,
        })),
        spendingByDay: dailyAgg.map((d) => ({
          date: d._id,
          spent: Math.round(d.spent * 100) / 100,
          roundUps: Math.round(d.roundUps * 100) / 100,
          count: d.count,
        })),
        recentTransactions: recentTxns,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Server error loading dashboard",
    });
  }
});

export default router;
