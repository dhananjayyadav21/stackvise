import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Stock from "@/lib/models/Stock";
import { APP_CONFIG } from "@/lib/config/constants";
import { PROMPTS } from "@/lib/config/prompts";
import OpenAI from "openai";

// Initialize OpenAI conditionally
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { investmentAmount, durationMonths, preferredSectors } = body;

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
            inventoryString
        );

        // AI EXECUTION
        let suggestion;

        if (openai) {
            try {
                const aiResponse = await openai.chat.completions.create({
                    model: "gpt-4-turbo",
                    response_format: { type: "json_object" },
                    messages: [
                        { role: "system", content: systemPrompt }
                    ]
                });
                
                const content = aiResponse.choices[0]?.message?.content;
                if (!content) throw new Error("Empty AI response");
                
                suggestion = JSON.parse(content);
            } catch (err) {
                console.error("OpenAI Execution Error, falling back to heuristic mock:", err);
                // Fallback will run below
            }
        }

        // FALLBACK: Run Programmatic Mock if OpenAI is not configured or fails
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
                overallStrategy: `A ${riskProfile.toLowerCase()} strategy balancing long-term growth and stability.`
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
