import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Goal from "@/lib/models/Goal";
import User from "@/lib/models/User";
import Transaction from "@/lib/models/Transaction";

// GET: Fetch all goals for the current user
export async function GET(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        
        // Fetch goals sorted by closest target date first
        const goals = await Goal.find({ userId: user._id }).sort({ targetDate: 1 });
        
        return NextResponse.json(goals);
    } catch (error: any) {
        console.error("Fetch Goals Error:", error);
        return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
    }
}

// POST: Create a new financial goal
export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, targetAmount, targetDate, icon } = body;

        if (!name || !targetAmount || !targetDate) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        if (new Date(targetDate) <= new Date()) {
            return NextResponse.json({ error: "Target date must be in the future" }, { status: 400 });
        }

        await connectDB();

        const newGoal = await Goal.create({
            userId: user._id,
            name,
            targetAmount: Number(targetAmount),
            targetDate: new Date(targetDate),
            currentAmount: 0,
            icon: icon || "target",
            status: "ON_TRACK",
        });

        return NextResponse.json(
            { success: true, message: "Goal created successfully", goal: newGoal },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Create Goal Error:", error);
        return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { goalId, amountToFund } = body;

        if (!goalId || !amountToFund || amountToFund <= 0) {
            return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
        }

        await connectDB();

        const dbUser = await User.findById(user._id);
        if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });
        if (dbUser.balance < amountToFund) {
            return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
        }

        const goal = await Goal.findOne({ _id: goalId, userId: user._id });
        if (!goal) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

        dbUser.balance -= amountToFund;
        await dbUser.save();

        goal.currentAmount += amountToFund;
        if (goal.currentAmount >= goal.targetAmount) {
            goal.status = "ACHIEVED";
        } else {
            goal.status = "ON_TRACK";
        }
        await goal.save();

        await Transaction.create({
            userId: user._id,
            type: "BUY",
            totalAmount: amountToFund,
            symbol: "USD",
            status: "COMPLETED",
            description: `Allocated to Goal: ${goal.name}`
        });

        return NextResponse.json({ success: true, goal, userBalance: dbUser.balance });
    } catch (error: any) {
        console.error("Fund Goal Error:", error);
        return NextResponse.json({ error: "Failed to fund goal" }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const goalId = searchParams.get("goalId");

        if (!goalId) {
            return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
        }

        await connectDB();

        const goal = await Goal.findOne({ _id: goalId, userId: user._id });
        if (!goal) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

        if (goal.currentAmount > 0) {
            await User.findByIdAndUpdate(user._id, { $inc: { balance: goal.currentAmount } });
            await Transaction.create({
                userId: user._id,
                type: "SELL",
                totalAmount: goal.currentAmount,
                symbol: "USD",
                status: "COMPLETED",
                description: `Refunded from Goal: ${goal.name}`
            });
        }

        await Goal.deleteOne({ _id: goalId });

        return NextResponse.json({ success: true, message: "Goal deleted and funds refunded to wallet" });
    } catch (error: any) {
        console.error("Delete Goal Error:", error);
        return NextResponse.json({ error: "Failed to delete goal" }, { status: 500 });
    }
}
