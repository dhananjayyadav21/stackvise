import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import SIP from "@/lib/models/SIP";
import Stock from "@/lib/models/Stock";
import { APP_CONFIG } from "@/lib/config/constants";

// GET: Fetch all active/paused SIPs for the user
export async function GET(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        
        // Populate the stock details to show names and symbols on the frontend
        const sips = await SIP.find({ userId: user._id })
            .populate("stockId", "symbol name logo price")
            .sort({ nextRunDate: 1 });
            
        return NextResponse.json(sips);
    } catch (error: any) {
        console.error("Fetch SIPs Error:", error);
        return NextResponse.json({ error: "Failed to fetch SIPs" }, { status: 500 });
    }
}

// POST: Setup a new SIP
export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { stockId, amount, frequency, dayOfWeek, dayOfMonth } = body;

        if (!stockId || !amount || !frequency) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        if (amount < APP_CONFIG.MINIMUM_SIP_AMOUNT) {
            return NextResponse.json({ error: `Minimum SIP amount is ${APP_CONFIG.CURRENCY_SYMBOL}${APP_CONFIG.MINIMUM_SIP_AMOUNT}` }, { status: 400 });
        }

        await connectDB();

        // Verify stock exists
        const stock = await Stock.findById(stockId);
        if (!stock) {
            return NextResponse.json({ error: "Stock not found" }, { status: 404 });
        }

        // Calculate the very first nextRunDate
        let nextRunDate = new Date();
        if (frequency === "MONTHLY" && dayOfMonth) {
            // Set to next occurrence of that day
            nextRunDate.setDate(dayOfMonth);
            if (nextRunDate <= new Date()) {
                nextRunDate.setMonth(nextRunDate.getMonth() + 1);
            }
        } else if (frequency === "WEEKLY" && dayOfWeek) {
            // Set to next occurrence of that weekday (1-7)
            const currentDay = nextRunDate.getDay() === 0 ? 7 : nextRunDate.getDay();
            let daysUntilNext = dayOfWeek - currentDay;
            if (daysUntilNext <= 0) daysUntilNext += 7;
            nextRunDate.setDate(nextRunDate.getDate() + daysUntilNext);
        } else {
            return NextResponse.json({ error: "Invalid frequency scheduling parameters" }, { status: 400 });
        }

        // Set run time dynamically based on config
        nextRunDate.setHours(APP_CONFIG.DEFAULT_SIP_EXECUTION_HOUR, 0, 0, 0);

        const newSIP = await SIP.create({
            userId: user._id,
            stockId,
            amount: Number(amount),
            frequency,
            dayOfWeek,
            dayOfMonth,
            nextRunDate,
            status: "ACTIVE",
        });

        return NextResponse.json(
            { success: true, message: "SIP successfully scheduled", sip: newSIP },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Create SIP Error:", error);
        return NextResponse.json({ error: "Failed to create SIP" }, { status: 500 });
    }
}
