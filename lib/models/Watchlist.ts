import mongoose, { Document, Model, Schema } from "mongoose";

export interface IWatchlist extends Document {
    userId: mongoose.Types.ObjectId;
    stocks: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const watchlistSchema = new Schema<IWatchlist>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true, // One primary watchlist per user
        },
        stocks: [
            {
                type: Schema.Types.ObjectId,
                ref: "Stock",
            },
        ],
    },
    { timestamps: true }
);

const Watchlist: Model<IWatchlist> = mongoose.models.Watchlist || mongoose.model<IWatchlist>("Watchlist", watchlistSchema);

export default Watchlist;
