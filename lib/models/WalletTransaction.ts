import mongoose, { Document, Model, Schema } from "mongoose";

export interface IWalletTransaction extends Document {
    walletId: mongoose.Types.ObjectId;
    amount: number;
    type: "CREDIT" | "DEBIT";
    status: "PENDING" | "COMPLETED" | "FAILED";
    referenceId?: string; // Razorpay Order ID or Internal Trade ID
    description: string;
    createdAt: Date;
    updatedAt: Date;
}

const walletTransactionSchema = new Schema<IWalletTransaction>(
    {
        walletId: {
            type: Schema.Types.ObjectId,
            ref: "Wallet",
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0.01,
        },
        type: {
            type: String,
            enum: ["CREDIT", "DEBIT"],
            required: true,
        },
        status: {
            type: String,
            enum: ["PENDING", "COMPLETED", "FAILED"],
            default: "PENDING",
        },
        referenceId: {
            type: String,
        },
        description: {
            type: String,
            required: true,
        },
    },
    { timestamps: true }
);

// Optimize query for fetching transaction history
walletTransactionSchema.index({ walletId: 1, createdAt: -1 });

const WalletTransaction: Model<IWalletTransaction> =
    mongoose.models.WalletTransaction || mongoose.model<IWalletTransaction>("WalletTransaction", walletTransactionSchema);

export default WalletTransaction;
