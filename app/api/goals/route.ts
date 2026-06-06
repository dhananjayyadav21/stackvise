import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Goal from "@/lib/models/Goal";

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
