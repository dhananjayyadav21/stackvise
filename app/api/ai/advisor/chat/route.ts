import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Portfolio from "@/lib/models/Portfolio";
import Goal from "@/lib/models/Goal";
import SIP from "@/lib/models/SIP";
import Transaction from "@/lib/models/Transaction";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { messages } = body;

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json({ error: "Invalid messages history" }, { status: 400 });
        }

        await connectDB();

        // 1. Fetch User DB content
        const dbUser = await User.findById(user._id);
        const userBalance = dbUser?.balance || 0;
        const riskProfile = dbUser?.riskProfile || "MODERATE";

        // Fetch Portfolio
        const portfolioHoldings = await Portfolio.find({ userId: user._id });
        const portfolioString = portfolioHoldings.map(h => `- ${h.symbol}: ${h.shares.toFixed(4)} shares, Avg Buy Price: ₹${h.averageBuyPrice.toFixed(2)}`).join("\n") || "No holdings in portfolio.";

        // Fetch Goals
        const userGoals = await Goal.find({ userId: user._id });
        const goalsString = userGoals.map(g => `- Goal: ${g.name}, Target: ₹${g.targetAmount}, Current: ₹${g.currentAmount}, Timeline: ${new Date(g.targetDate).toLocaleDateString()}, Status: ${g.status}`).join("\n") || "No active goals.";

        // Fetch SIPs
        const userSips = await SIP.find({ userId: user._id }).populate("stockId");
        const sipsString = userSips.map(s => `- SIP: ${(s.stockId as any)?.symbol || "Stock"}, Amount: ₹${s.amount}, Frequency: ${s.frequency}, Status: ${s.status}`).join("\n") || "No active SIPs.";

        // Fetch Recent Transactions
        const userTxns = await Transaction.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5);
        const txnsString = userTxns.map(t => `- Txn: ${t.type} ${t.symbol || "USD"}, Amount: ₹${t.totalAmount}, Status: ${t.status}, Date: ${new Date(t.createdAt).toLocaleDateString()}`).join("\n") || "No recent transactions.";

        const dbContentString = `
=== USER WALLET & RISK ===
Balance: ₹${userBalance.toFixed(2)}
Risk Profile: ${riskProfile}

=== PORTFOLIO HOLDINGS ===
${portfolioString}

=== FINANCIAL GOALS ===
${goalsString}

=== SYSTEMATIC INVESTMENT PLANS (SIPs) ===
${sipsString}

=== RECENT TRANSACTIONS ===
${txnsString}
`;

        const systemPrompt = `You are StakeWise AI Wealth Advisor, a highly experienced and friendly financial guide.
Your goal is to provide concise, clear, and actionable investment advice.
Below is the user's real-time financial database information:
${dbContentString}

INSTRUCTIONS:
1. Always prioritize using the real-time database details above to answer the user's questions about their balance, portfolio, goals, or SIPs. Use the exact numbers from the DB.
2. If the user asks general financial questions, you can provide general expert advice.
3. Keep your response concise, readable, and structured. Use bullet points and bold text where appropriate. Avoid overly long walls of text.
4. Ensure your response is directly tailored to their risk profile (${riskProfile}) and current financial standing.
5. Do not hallucinate or manufacture any holdings or goals not listed above.
6. Provide response in clear markdown format.
`;

        // Format conversation history for Gemini
        const chatHistoryString = messages.map((m: any) => `${m.role === 'user' ? 'User' : 'Advisor'}: ${m.content}`).join("\n");
        const latestPrompt = `${chatHistoryString}\n\nAdvisor (give your next response using the instructions above):`;

        let reply = "";

        if (genAI) {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await model.generateContent([
                { text: systemPrompt },
                { text: latestPrompt }
            ]);
            reply = result.response.text();
        }

        if (!reply) {
            // Fallback response generator
            const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";
            if (lastUserMsg.includes("balance") || lastUserMsg.includes("wallet") || lastUserMsg.includes("money")) {
                reply = `Your current available wallet balance is **₹${userBalance.toFixed(2)}**. You can use these funds to purchase stocks or allocate towards your financial goals.`;
            } else if (lastUserMsg.includes("portfolio") || lastUserMsg.includes("holdings") || lastUserMsg.includes("own")) {
                reply = `Here is a summary of your portfolio holdings:\n\n${portfolioHoldings.map(h => `* **${h.symbol}**: ${h.shares.toFixed(4)} shares (Avg Price: ₹${h.averageBuyPrice.toFixed(2)})`).join("\n") || "You do not have any holdings yet. Visit the Market page to buy your first stock!"}\n\nYour risk profile is set to **${riskProfile}**.`;
            } else if (lastUserMsg.includes("goal") || lastUserMsg.includes("target")) {
                reply = `Here are your current financial goals:\n\n${userGoals.map(g => `* **${g.name}**: Target of ₹${g.targetAmount} (Currently funded: ₹${g.currentAmount} - **${g.status}**)`).join("\n") || "No financial goals created yet."}`;
            } else {
                reply = `I am your StakeWise Wealth Advisor. Your risk profile is **${riskProfile}** and you have **₹${userBalance.toFixed(2)}** in your wallet. How can I assist you with your portfolio or goals today?`;
            }
        }

        return NextResponse.json({ success: true, reply });
    } catch (error: any) {
        console.error("AI Advisor Chat Error:", error);
        return NextResponse.json({ error: "Failed to generate response" }, { status: 500 });
    }
}
