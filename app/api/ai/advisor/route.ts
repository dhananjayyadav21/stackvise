import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Stock from "@/lib/models/Stock";
import { APP_CONFIG } from "@/lib/config/constants";
import { PROMPTS } from "@/lib/config/prompts";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini conditionally
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { investmentAmount, durationMonths, preferredSectors, goal } = body;

        if (!investmentAmount || investmentAmount < APP_CONFIG.MINIMUM_AI_INVESTMENT) {
            return NextResponse.json({ error: `Minimum investment for AI strategy is ${APP_CONFIG.CURRENCY_SYMBOL}${APP_CONFIG.MINIMUM_AI_INVESTMENT}` }, { status: 400 });
        }

        await connectDB();
        
        // Fetch User's risk profile
        const dbUser = await User.findById(user._id);
        const riskProfile = dbUser?.riskProfile || "MODERATE";

        // Fetch available platform inventory to feed to the AI
        const availableStocks = await Stock.find({ availableShares: { $gt: 0 } }).select("symbol name sector risk growthScore");

        // Construct the strict system prompt using the central prompt configuration
        const inventoryString = availableStocks.map(s => `- ${s.symbol} (${s.name}): Sector=${s.sector}, Risk=${s.risk}, GrowthScore=${s.growthScore}`).join("\n");
        const preferredSectorsString = preferredSectors?.join(", ") || "No preference";
        
        const systemPrompt = PROMPTS.getAdvisorSystemPrompt(
            riskProfile,
            investmentAmount,
            durationMonths,
            preferredSectorsString,
            inventoryString,
            goal
        );

        // AI EXECUTION
        let suggestion;

        if (genAI) {
            try {
                const model = genAI.getGenerativeModel({ 
                    model: "gemini-1.5-flash", 
                    generationConfig: { responseMimeType: "application/json" } 
                });
                
                const result = await model.generateContent(systemPrompt);
                const content = result.response.text();
                if (!content) throw new Error("Empty AI response");
                
                suggestion = JSON.parse(content);
            } catch (err) {
                console.error("Gemini Execution Error, falling back to heuristic mock:", err);
                // Fallback will run below
            }
        }

        // FALLBACK: Run Programmatic Mock if Gemini is not configured or fails
        if (!suggestion) {
            let mockAllocations: any[] = [];
            let remaining = 100;
            
            const filteredStocks = preferredSectors && preferredSectors.length > 0 
                ? availableStocks.filter(s => preferredSectors.includes(s.sector))
                : availableStocks;
                
            const targetStocks = filteredStocks.length >= 3 ? filteredStocks.slice(0, 3) : availableStocks.slice(0, 3);
            
            targetStocks.forEach((stock, index) => {
                const alloc = index === targetStocks.length - 1 ? remaining : Math.floor(remaining / 2);
                remaining -= alloc;
                mockAllocations.push({
                    symbol: stock.symbol,
                    percentage: alloc,
                    reasoning: `Strong ${stock.sector} alignment with a growth score of ${stock.growthScore}.`
                });
            });

            suggestion = {
                allocations: mockAllocations,
                expectedAnnualReturn: riskProfile === "AGGRESSIVE" ? 18.5 : riskProfile === "CONSERVATIVE" ? 8.5 : 12.0,
                projectedFutureValue: investmentAmount * Math.pow(1 + (riskProfile === "AGGRESSIVE" ? 0.185 : 0.12), durationMonths / 12),
                overallStrategy: `A ${riskProfile.toLowerCase()} strategy balancing long-term growth and stability.`,
                sipRecommendation: "Consider breaking this investment into equal monthly SIP installments to average out market volatility."
            };
        }

        return NextResponse.json({
            success: true,
            suggestion: suggestion
        });

    } catch (error: any) {
        console.error("AI Advisor Error:", error);
        return NextResponse.json({ error: "Failed to generate AI advice" }, { status: 500 });
    }
}
