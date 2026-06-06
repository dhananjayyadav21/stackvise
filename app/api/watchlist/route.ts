import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Watchlist from "@/lib/models/Watchlist";
import "@/lib/models/Stock"; // Ensure Stock model is registered for populate

// GET: Fetch the user's watchlist with populated stock data
export async function GET(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        
        let watchlist = await Watchlist.findOne({ userId: user._id }).populate("stocks", "symbol name price change changePercent logo");
        
        if (!watchlist) {
            watchlist = await Watchlist.create({ userId: user._id, stocks: [] });
        }

        return NextResponse.json({ success: true, watchlist });
    } catch (error: any) {
        console.error("Watchlist Fetch Error:", error);
        return NextResponse.json({ error: "Failed to fetch watchlist" }, { status: 500 });
    }
}

// POST: Add or Remove a stock from the watchlist
export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { stockId, action } = body;

        if (!stockId || !action || !["ADD", "REMOVE"].includes(action)) {
            return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
        }

        await connectDB();

        let watchlist = await Watchlist.findOne({ userId: user._id });
        if (!watchlist) {
            watchlist = await Watchlist.create({ userId: user._id, stocks: [] });
        }

        if (action === "ADD") {
            // Prevent duplicates
            if (!watchlist.stocks.some((id: any) => id.toString() === stockId.toString())) {
                watchlist.stocks.push(stockId);
            }
        } else if (action === "REMOVE") {
            watchlist.stocks = watchlist.stocks.filter((id: any) => id.toString() !== stockId.toString());
        }

        await watchlist.save();

        return NextResponse.json({ success: true, message: `Stock ${action.toLowerCase()}ed successfully` });

    } catch (error: any) {
        console.error("Watchlist Update Error:", error);
        return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 });
    }
}
