import mongoose, { Document, Model, Schema } from "mongoose";

export interface IGoal extends Document {
    userId: mongoose.Types.ObjectId;
    name: string; // e.g., "Retirement", "House"
    targetAmount: number;
    currentAmount: number;
    targetDate: Date;
    icon?: string;
    linkedSips: mongoose.Types.ObjectId[]; // SIPs contributing to this goal
    status: "ON_TRACK" | "BEHIND" | "ACHIEVED";
    createdAt: Date;
    updatedAt: Date;
}

const goalSchema = new Schema<IGoal>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        targetAmount: {
            type: Number,
            required: true,
            min: 1,
        },
        currentAmount: {
            type: Number,
            default: 0,
            min: 0,
        },
        targetDate: {
            type: Date,
            required: true,
        },
        icon: {
            type: String,
            default: "target", // Can map to lucide-react icons
        },
        linkedSips: [
            {
                type: Schema.Types.ObjectId,
                ref: "SIP",
            },
        ],
        status: {
            type: String,
            enum: ["ON_TRACK", "BEHIND", "ACHIEVED"],
            default: "ON_TRACK",
        },
    },
    { timestamps: true }
);

goalSchema.index({ userId: 1 });

const Goal: Model<IGoal> = mongoose.models.Goal || mongoose.model<IGoal>("Goal", goalSchema);

export default Goal;
