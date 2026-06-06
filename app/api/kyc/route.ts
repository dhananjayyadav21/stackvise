import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

// POST: Submit KYC details (PAN/Aadhaar)
export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { panNumber, documentHash } = body;

        // Strict Regex for Indian PAN Card
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

        if (!panNumber || !panRegex.test(panNumber.toUpperCase())) {
            return NextResponse.json({ error: "Invalid PAN Card format" }, { status: 400 });
        }

        await connectDB();

        const dbUser = await User.findById(user._id);
        
        if (dbUser.kycStatus === "VERIFIED") {
            return NextResponse.json({ error: "User is already verified" }, { status: 400 });
        }

        // Mocking an external KYC Gateway call (e.g., Digilocker / NSDL API)
        const isMockKycSuccess = true; 

        if (isMockKycSuccess) {
            dbUser.pan = panNumber.toUpperCase();
            dbUser.kycStatus = "VERIFIED";
            await dbUser.save();

            return NextResponse.json({ 
                success: true, 
                message: "KYC Verified successfully. Your wallet limits have been upgraded.",
                kycStatus: "VERIFIED"
            });
        } else {
            dbUser.kycStatus = "REJECTED";
            await dbUser.save();

            return NextResponse.json({ 
                success: false, 
                error: "KYC Verification failed via upstream provider.",
                kycStatus: "REJECTED"
            }, { status: 400 });
        }

    } catch (error: any) {
        console.error("KYC Error:", error);
        return NextResponse.json({ error: "KYC processing failed due to server error" }, { status: 500 });
    }
}
