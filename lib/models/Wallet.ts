import mongoose, { Document, Model, Schema } from "mongoose";

export interface IWallet extends Document {
    userId: mongoose.Types.ObjectId;
    balance: number;
    lockedBalance: number; // Balance reserved for pending orders
    currency: string;
    createdAt: Date;
    updatedAt: Date;
}

const walletSchema = new Schema<IWallet>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true, // One wallet per user
        },
        balance: {
            type: Number,
            required: true,
            default: 0,
            min: 0,
        },
        lockedBalance: {
            type: Number,
            required: true,
            default: 0,
            min: 0,
        },
        currency: {
            type: String,
            required: true,
            default: "INR",
        },
    },
    { timestamps: true }
);

// Optimize queries by userId
walletSchema.index({ userId: 1 });

const Wallet: Model<IWallet> = mongoose.models.Wallet || mongoose.model<IWallet>("Wallet", walletSchema);

export default Wallet;
