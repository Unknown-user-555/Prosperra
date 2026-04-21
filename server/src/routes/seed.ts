import { Router, Response } from "express";
import mongoose from "mongoose";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import Transaction, { computeRoundUp } from "../models/Transaction";

const router = Router();

// Realistic Indian merchants & categories
const MERCHANTS = [
  { name: "Swiggy", category: "food" },
  { name: "Zomato", category: "food" },
  { name: "Starbucks", category: "food" },
  { name: "McDonald's", category: "food" },
  { name: "Chai Point", category: "food" },
  { name: "Uber", category: "transport" },
  { name: "Ola", category: "transport" },
  { name: "Rapido", category: "transport" },
  { name: "Metro Card Recharge", category: "transport" },
  { name: "Shell Petrol Pump", category: "transport" },
  { name: "Amazon", category: "shopping" },
  { name: "Flipkart", category: "shopping" },
  { name: "Myntra", category: "shopping" },
  { name: "Nykaa", category: "shopping" },
  { name: "Croma", category: "shopping" },
  { name: "Jio Recharge", category: "bills" },
  { name: "Airtel Postpaid", category: "bills" },
  { name: "Electricity Bill", category: "bills" },
  { name: "Water Bill", category: "bills" },
  { name: "Netflix", category: "entertainment" },
  { name: "Spotify", category: "entertainment" },
  { name: "BookMyShow", category: "entertainment" },
  { name: "YouTube Premium", category: "entertainment" },
  { name: "Gym Membership", category: "other" },
  { name: "Pharmacy", category: "other" },
];

function randomAmount(category: string): number {
  const ranges: Record<string, [number, number]> = {
    food: [49, 650],
    transport: [29, 450],
    shopping: [199, 3999],
    bills: [149, 1499],
    entertainment: [99, 699],
    other: [50, 999],
  };
  const [min, max] = ranges[category] || [50, 500];
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

/**
 * POST /api/seed
 * Generate 90 days of realistic mock transactions for the current user.
 * Idempotent — clears existing seed data first.
 */
router.post("/", protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.id);

    // Clear existing seed data for this user
    await Transaction.deleteMany({ userId, source: "seed" });

    const transactions: any[] = [];
    const now = new Date();

    // Generate 3-8 transactions per day for 90 days
    for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
      const txnCount = Math.floor(Math.random() * 6) + 3;
      const day = new Date(now);
      day.setDate(day.getDate() - dayOffset);

      for (let i = 0; i < txnCount; i++) {
        const merchant = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)];
        const amount = randomAmount(merchant.category);
        const { roundedTo, roundUp } = computeRoundUp(amount);

        // Random hour between 7am and 11pm
        const hour = Math.floor(Math.random() * 16) + 7;
        const minute = Math.floor(Math.random() * 60);
        const txnDate = new Date(day);
        txnDate.setHours(hour, minute, 0, 0);

        transactions.push({
          userId,
          merchant: merchant.name,
          category: merchant.category,
          amount,
          roundedTo,
          roundUp,
          date: txnDate,
          source: "seed",
          invested: false,
        });
      }
    }

    await Transaction.insertMany(transactions);

    res.json({
      success: true,
      message: `Seeded ${transactions.length} transactions over 90 days`,
      data: {
        count: transactions.length,
        dateRange: {
          from: transactions[transactions.length - 1]?.date,
          to: transactions[0]?.date,
        },
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ success: false, message: "Server error seeding data" });
  }
});

export default router;
