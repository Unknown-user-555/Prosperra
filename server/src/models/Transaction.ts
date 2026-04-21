import mongoose, { Document, Schema } from "mongoose";

export interface ITransaction extends Document {
  userId: mongoose.Types.ObjectId;
  merchant: string;
  category: string;
  amount: number;
  roundedTo: number;
  roundUp: number;
  date: Date;
  source: "manual" | "seed" | "aggregator";
  invested: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    merchant: {
      type: String,
      required: [true, "Merchant name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["food", "transport", "shopping", "bills", "entertainment", "other"],
      default: "other",
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be positive"],
    },
    roundedTo: {
      type: Number,
      required: true,
    },
    roundUp: {
      type: Number,
      required: true,
      min: 0,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    source: {
      type: String,
      enum: ["manual", "seed", "aggregator"],
      default: "manual",
    },
    invested: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for querying user transactions by date
transactionSchema.index({ userId: 1, date: -1 });

/**
 * Static helper: compute the round-up to the nearest ₹10.
 */
export function computeRoundUp(amount: number): {
  roundedTo: number;
  roundUp: number;
} {
  const roundedTo = Math.ceil(amount / 10) * 10;
  const roundUp = Math.round((roundedTo - amount) * 100) / 100;
  // If amount is already a multiple of 10, round up to the next 10
  return {
    roundedTo: roundUp === 0 ? roundedTo + 10 : roundedTo,
    roundUp: roundUp === 0 ? 10 : roundUp,
  };
}

const Transaction = mongoose.model<ITransaction>(
  "Transaction",
  transactionSchema
);

export default Transaction;
