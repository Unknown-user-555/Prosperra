import mongoose, { Document, Schema } from "mongoose";

export interface IRoundUp extends Document {
  userId: mongoose.Types.ObjectId;
  totalAmount: number;
  transactionIds: mongoose.Types.ObjectId[];
  allocation: {
    stocks: number;
    gold: number;
    crypto: number;
  };
  investedAt: Date;
  status: "pending" | "invested";
  createdAt: Date;
  updatedAt: Date;
}

const roundUpSchema = new Schema<IRoundUp>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    transactionIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Transaction",
      },
    ],
    allocation: {
      stocks: { type: Number, required: true },
      gold: { type: Number, required: true },
      crypto: { type: Number, required: true },
    },
    investedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["pending", "invested"],
      default: "invested",
    },
  },
  {
    timestamps: true,
  }
);

const RoundUp = mongoose.model<IRoundUp>("RoundUp", roundUpSchema);

export default RoundUp;
