import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Transaction from "@/lib/models/Transaction";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { amount, type = "DEPOSIT" } = body;

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        await connectDB();

        if (type === "DEPOSIT") {
            console.log(`[Wallet] Processing deposit for user ${user._id}: $${amount}`);

            // 1. Update User Balance
            const updatedUser = await User.findByIdAndUpdate(
                user._id,
                { $inc: { balance: amount } },
                { new: true }
            );

            console.log(`[Wallet] Updated user balance: ${updatedUser?.balance}`);

            // 2. Log Transaction
            await Transaction.create({
                userId: user._id,
                type: "DEPOSIT",
                totalAmount: amount,
                symbol: "USD",
                status: "COMPLETED"
            });

            return NextResponse.json({ message: "Deposit successful", balance: updatedUser.balance });
        }

        if (type === "WITHDRAW") {
            console.log(`[Wallet] Processing withdrawal for user ${user._id}: $${amount}`);

            const dbUser = await User.findById(user._id);
            if (!dbUser) {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }

            if (dbUser.balance < amount) {
                return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
            }

            const updatedUser = await User.findByIdAndUpdate(
                user._id,
                { $inc: { balance: -amount } },
                { new: true }
            );

            console.log(`[Wallet] Updated user balance (withdraw): ${updatedUser?.balance}`);

            await Transaction.create({
                userId: user._id,
                type: "WITHDRAW",
                totalAmount: amount,
                symbol: "USD",
                status: "COMPLETED",
                description: "Wallet Withdrawal"
            });

            return NextResponse.json({ message: "Withdrawal successful", balance: updatedUser.balance });
        }

    } catch (error) {
        console.error("Wallet error:", error);
        return NextResponse.json({ error: "Transaction failed" }, { status: 500 });
    }
}
