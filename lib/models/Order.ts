import mongoose, { Document, Model, Schema } from "mongoose";

export interface IOrder extends Document {
    userId: mongoose.Types.ObjectId;
    stockId: mongoose.Types.ObjectId;
    type: "BUY" | "SELL";
    orderType: "MARKET" | "LIMIT";
    quantity: number;
    targetPrice?: number; // Only for LIMIT orders
    executedPrice?: number;
    status: "PENDING" | "EXECUTED" | "CANCELLED" | "FAILED";
    createdAt: Date;
    updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        stockId: {
            type: Schema.Types.ObjectId,
            ref: "Stock",
            required: true,
        },
        type: {
            type: String,
            enum: ["BUY", "SELL"],
            required: true,
        },
        orderType: {
            type: String,
            enum: ["MARKET", "LIMIT"],
            default: "MARKET",
        },
        quantity: {
            type: Number,
            required: true,
            min: 0.0001, // Fractional shares
        },
        targetPrice: {
            type: Number,
        },
        executedPrice: {
            type: Number,
        },
        status: {
            type: String,
            enum: ["PENDING", "EXECUTED", "CANCELLED", "FAILED"],
            default: "PENDING",
        },
    },
    { timestamps: true }
);

orderSchema.index({ userId: 1, status: 1 });
orderSchema.index({ stockId: 1, status: 1 }); // For matching limit orders

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>("Order", orderSchema);

export default Order;
