import mongoose, { Document, Schema } from "mongoose";

export interface IPortfolioAllocation extends Document {
  userId: mongoose.Types.ObjectId;
  stocks: number;
  gold: number;
  crypto: number;
  updatedAt: Date;
  createdAt: Date;
}

const portfolioAllocationSchema = new Schema<IPortfolioAllocation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    stocks: {
      type: Number,
      required: true,
      default: 50,
      min: 0,
      max: 100,
    },
    gold: {
      type: Number,
      required: true,
      default: 30,
      min: 0,
      max: 100,
    },
    crypto: {
      type: Number,
      required: true,
      default: 20,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Validate that allocations sum to 100.
 */
portfolioAllocationSchema.pre("save", function (next) {
  const sum = this.stocks + this.gold + this.crypto;
  if (Math.abs(sum - 100) > 0.01) {
    next(new Error(`Allocations must sum to 100, got ${sum}`));
  } else {
    next();
  }
});

const PortfolioAllocation = mongoose.model<IPortfolioAllocation>(
  "PortfolioAllocation",
  portfolioAllocationSchema
);

export default PortfolioAllocation;
