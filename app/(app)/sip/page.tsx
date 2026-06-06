import { connectDB } from "@/lib/db";
import SIP from "@/lib/models/SIP";
import Stock from "@/lib/models/Stock";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import SIPClient from "./SIPClient";

export default async function SIPPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    await connectDB();

    const rawSips = await SIP.find({ userId: user._id })
        .populate({ path: "stockId", model: Stock, select: "symbol name logo price" })
        .sort({ createdAt: -1 })
        .lean();

    const sips = rawSips.map((sip: any) => ({
        ...sip,
        _id: sip._id.toString(),
        userId: sip.userId.toString(),
        stockId: sip.stockId ? {
            ...sip.stockId,
            _id: sip.stockId._id.toString()
        } : null,
        nextRunDate: sip.nextRunDate.toISOString(),
        createdAt: sip.createdAt.toISOString(),
        updatedAt: sip.updatedAt.toISOString(),
    }));

    // For the "Create SIP" modal, we need a list of active stocks
    const rawStocks = await Stock.find({}).select("symbol name logo price").sort({ symbol: 1 }).lean();
    const stocks = rawStocks.map((s: any) => ({
        ...s,
        _id: s._id.toString()
    }));

    return <SIPClient initialSips={sips} availableStocks={stocks} />;
}
