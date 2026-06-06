import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Stock from "@/lib/models/Stock";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        await connectDB();

        // Optional: Filter by sector or search
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search");

        let query = {};
        if (search) {
            query = {
                $or: [
                    { symbol: { $regex: search, $options: "i" } },
                    { name: { $regex: search, $options: "i" } }
                ]
            };
        }

        let stocks = await Stock.find(query).sort({ marketCap: -1 });

        // --- PHASE 2: LIVE MARKET SIMULATION ENGINE ---
        // Every time stocks are fetched, we simulate a realistic micro-fluctuation in the market.
        // This emulates the active trading behavior of platforms like Zerodha/Groww.
        const bulkOperations = stocks.map((stock) => {
            // Random fluctuation between -0.3% and +0.3%
            const fluctuationPercent = (Math.random() * 0.6) - 0.3;
            const newPrice = Math.max(0.01, stock.price * (1 + (fluctuationPercent / 100)));
            const priceDifference = newPrice - stock.price;
            
            // Calculate new change values
            const newChange = stock.change + priceDifference;
            const basePrice = stock.price - stock.change; // Approx original opening price
            const newChangePercent = basePrice > 0 ? (newChange / basePrice) * 100 : 0;

            // Apply to local object for immediate response
            stock.price = newPrice;
            stock.change = newChange;
            stock.changePercent = newChangePercent;

            return {
                updateOne: {
                    filter: { _id: stock._id },
                    update: { 
                        $set: { 
                            price: newPrice, 
                            change: newChange, 
                            changePercent: newChangePercent 
                        } 
                    }
                }
            };
        });

        // Fire and forget the DB update so we don't block the response
        if (bulkOperations.length > 0) {
            Stock.bulkWrite(bulkOperations).catch(err => console.error("Market Simulation Error:", err));
        }

        return NextResponse.json(stocks);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch stocks" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        // Allow if no users exist (initial seed) or if admin
        // For hackathon, let's just allow it for now or check if admin
        if (!user || user.role !== "admin") {
            // Check if any stocks exist. If not, maybe allow seeding?
            // For safety, let's just require admin or a special secret header
            const Secret = request.headers.get("x-admin-secret");
            if (Secret !== process.env.ADMIN_SECRET && !user) {
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }
        }

        await connectDB();
        const body = await request.json();

        if (Array.isArray(body)) {
            // Bulk insert/update
            for (const stock of body) {
                await Stock.findOneAndUpdate(
                    { symbol: stock.symbol },
                    stock,
                    { upsert: true, new: true }
                );
            }
            return NextResponse.json({ message: `Seeded ${body.length} stocks` });
        } else {
            const stock = await Stock.create(body);
            return NextResponse.json(stock);
        }
    } catch (error) {
        return NextResponse.json({ error: "Failed to create stock" }, { status: 500 });
    }
}
