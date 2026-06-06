import mongoose, { Document, Model, Schema } from "mongoose";

export interface ISIP extends Document {
    userId: mongoose.Types.ObjectId;
    stockId: mongoose.Types.ObjectId;
    amount: number;
    frequency: "WEEKLY" | "MONTHLY";
    dayOfWeek?: number; // 1-7 for WEEKLY
    dayOfMonth?: number; // 1-28 for MONTHLY
    nextRunDate: Date;
    status: "ACTIVE" | "PAUSED" | "CANCELLED";
    failures: number; // To track failed attempts
    createdAt: Date;
    updatedAt: Date;
}

const sipSchema = new Schema<ISIP>(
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
        amount: {
            type: Number,
            required: true,
            min: 1, // Minimum SIP amount
        },
        frequency: {
            type: String,
            enum: ["WEEKLY", "MONTHLY"],
            required: true,
        },
        dayOfWeek: {
            type: Number,
            min: 1,
            max: 7,
        },
        dayOfMonth: {
            type: Number,
            min: 1,
            max: 28, // Avoid 29, 30, 31 for month-end consistency
        },
        nextRunDate: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["ACTIVE", "PAUSED", "CANCELLED"],
            default: "ACTIVE",
        },
        failures: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

// Indexes for fast cron job fetching
sipSchema.index({ status: 1, nextRunDate: 1 });
sipSchema.index({ userId: 1 });

const SIP: Model<ISIP> = mongoose.models.SIP || mongoose.model<ISIP>("SIP", sipSchema);

export default SIP;
