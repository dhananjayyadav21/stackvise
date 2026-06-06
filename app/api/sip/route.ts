import { NextResponse } from "next/dist/server/web/spec-extension/response";
import { connectDB } from "@/lib/db";
import SIP from "@/lib/models/SIP";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { stockId, amount, frequency, day } = body;

        if (!stockId || !amount || amount < 1 || !["WEEKLY", "MONTHLY"].includes(frequency)) {
            return NextResponse.json({ error: "Invalid SIP parameters" }, { status: 400 });
        }

        await connectDB();

        // Calculate next run date
        const now = new Date();
        let nextRunDate = new Date();
        if (frequency === "MONTHLY") {
            const d = day || 1;
            nextRunDate.setDate(d);
            if (now.getDate() >= d) {
                nextRunDate.setMonth(nextRunDate.getMonth() + 1);
            }
        } else {
            // Weekly logic
            const d = day || 1; // 1=Mon, 7=Sun
            const currentDay = now.getDay() === 0 ? 7 : now.getDay();
            let diff = d - currentDay;
            if (diff <= 0) diff += 7;
            nextRunDate.setDate(now.getDate() + diff);
        }

        const newSip = new SIP({
            userId: user._id,
            stockId,
            amount,
            frequency,
            dayOfWeek: frequency === "WEEKLY" ? day : undefined,
            dayOfMonth: frequency === "MONTHLY" ? day : undefined,
            nextRunDate,
            status: "ACTIVE"
        });

        await newSip.save();

        return NextResponse.json({ success: true, sipId: newSip._id.toString() });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Failed to create SIP" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { sipId, status } = body;

        if (!sipId || !["ACTIVE", "PAUSED"].includes(status)) {
            return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
        }

        await connectDB();

        const sip = await SIP.findOne({ _id: sipId, userId: user._id });
        if (!sip) {
            return NextResponse.json({ error: "SIP not found" }, { status: 404 });
        }

        sip.status = status;
        await sip.save();

        return NextResponse.json({ success: true, status: sip.status });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Failed to update SIP" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const sipId = searchParams.get("sipId");

        if (!sipId) {
            return NextResponse.json({ error: "SIP ID is required" }, { status: 400 });
        }

        await connectDB();

        const sip = await SIP.findOneAndDelete({ _id: sipId, userId: user._id });
        if (!sip) {
            return NextResponse.json({ error: "SIP not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "SIP deleted successfully" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Failed to delete SIP" }, { status: 500 });
    }
}
