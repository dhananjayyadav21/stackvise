import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SIP from "@/lib/models/SIP";
import Wallet from "@/lib/models/Wallet";
import WalletTransaction from "@/lib/models/WalletTransaction";
import Order from "@/lib/models/Order";
import Portfolio from "@/lib/models/Portfolio";
import Stock from "@/lib/models/Stock";

// This endpoint should be triggered by a Cron Job scheduler (e.g. Vercel Cron, AWS EventBridge)
export async function POST(request: Request) {
    try {
        // In production, verify authorization headers to ensure only your cron scheduler can call this
        const authHeader = request.headers.get("authorization");
        if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return NextResponse.json({ error: "Unauthorized cron trigger" }, { status: 401 });
        }

        await connectDB();
        
        // Find all active SIPs scheduled for today or earlier
        const now = new Date();
        const dueSips = await SIP.find({
            status: "ACTIVE",
            nextRunDate: { $lte: now }
        }).populate("stockId");

        const results = {
            processed: 0,
            failed: 0,
            skipped: 0
        };

        for (const sip of dueSips) {
            try {
                // Fetch the user's wallet
                const wallet = await Wallet.findOne({ userId: sip.userId });
                const stock = await Stock.findById(sip.stockId);

                if (!wallet || !stock) {
                    sip.failures += 1;
                    if (sip.failures >= 3) sip.status = "PAUSED";
                    await sip.save();
                    results.failed++;
                    continue;
                }

                // Check sufficient balance
                if (wallet.balance < sip.amount) {
                    sip.failures += 1;
                    if (sip.failures >= 3) sip.status = "PAUSED";
                    // Send insufficient balance notification logic here
                    await sip.save();
                    results.skipped++;
                    continue;
                }

                // 1. Deduct from wallet
                wallet.balance -= sip.amount;
                await wallet.save();

                // 2. Record Wallet Transaction
                await WalletTransaction.create({
                    walletId: wallet._id,
                    amount: sip.amount,
                    type: "DEBIT",
                    status: "COMPLETED",
                    description: `SIP execution for ${stock.symbol}`,
                });

                // 3. Create and execute Order
                const fractionalShares = sip.amount / stock.price;
                await Order.create({
                    userId: sip.userId,
                    stockId: stock._id,
                    type: "BUY",
                    orderType: "MARKET",
                    quantity: fractionalShares,
                    executedPrice: stock.price,
                    status: "EXECUTED",
                });

                // 4. Add to Portfolio
                let portfolioItem = await Portfolio.findOne({ userId: sip.userId, stockId: stock._id });
                if (portfolioItem) {
                    // Recalculate average buy price
                    const totalCost = (portfolioItem.shares * portfolioItem.averageBuyPrice) + sip.amount;
                    portfolioItem.shares += fractionalShares;
                    portfolioItem.averageBuyPrice = totalCost / portfolioItem.shares;
                    await portfolioItem.save();
                } else {
                    await Portfolio.create({
                        userId: sip.userId,
                        stockId: stock._id,
                        symbol: stock.symbol,
                        shares: fractionalShares,
                        averageBuyPrice: stock.price,
                    });
                }

                // 5. Update SIP nextRunDate and reset failures
                let nextRun = new Date(sip.nextRunDate);
                if (sip.frequency === "MONTHLY") {
                    nextRun.setMonth(nextRun.getMonth() + 1);
                } else if (sip.frequency === "WEEKLY") {
                    nextRun.setDate(nextRun.getDate() + 7);
                }
                
                sip.nextRunDate = nextRun;
                sip.failures = 0;
                await sip.save();

                results.processed++;
            } catch (innerError) {
                console.error(`Failed to process SIP ${sip._id}:`, innerError);
                results.failed++;
            }
        }

        return NextResponse.json({
            success: true,
            message: "SIP batch execution completed",
            details: results
        });

    } catch (error: any) {
        console.error("Cron SIP Execution Error:", error);
        return NextResponse.json({ error: "Batch execution failed" }, { status: 500 });
    }
}
