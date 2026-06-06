import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Portfolio from "@/lib/models/Portfolio";
import Stock from "@/lib/models/Stock";
import { 
    calculatePortfolioExpectedReturn, 
    calculatePortfolioVariance, 
    calculateSharpeRatio, 
    calculateDiversificationScore 
} from "@/lib/services/mptService";
import { APP_CONFIG } from "@/lib/config/constants";

export async function GET(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        // Fetch User's Portfolio with full Stock details to get Sectors and Prices
        const portfolioItems = await Portfolio.find({ userId: user._id });
        
        if (!portfolioItems || portfolioItems.length === 0) {
            return NextResponse.json({
                expectedReturn: 0,
                sharpeRatio: 0,
                diversificationScore: 0,
                riskProfile: "N/A (Empty Portfolio)",
                allocations: []
            });
        }

        let totalPortfolioValue = 0;
        const assets = [];
        const sectorWeights: Record<string, number> = {};

        // Pass 1: Calculate total value to determine weights
        for (const item of portfolioItems) {
            const stock = await Stock.findById(item.stockId);
            if (!stock) continue;
            
            const value = item.shares * stock.price;
            totalPortfolioValue += value;
            
            // In a real production app, 'expectedReturn' and 'volatility' would be pulled 
            // from a daily-updated metrics table (e.g., StockMetrics model) calculated by a Python chron.
            // Here we map mock/approximate values based on Stock growthScore and Risk category.
            const mockExpectedReturn = (stock.growthScore / 100) * 0.20; // Up to 20% annualized
            const mockVolatility = stock.risk === "High" ? 0.25 : stock.risk === "Medium" ? 0.15 : 0.08;

            assets.push({
                symbol: stock.symbol,
                value: value,
                sector: stock.sector,
                expectedReturn: mockExpectedReturn,
                volatility: mockVolatility
            });
        }

        // Pass 2: Calculate weights and MPT metrics
        const mptAssets = assets.map(asset => {
            const weight = asset.value / totalPortfolioValue;
            
            // Tally sector weights
            if (!sectorWeights[asset.sector]) sectorWeights[asset.sector] = 0;
            sectorWeights[asset.sector] += weight;

            return {
                symbol: asset.symbol,
                weight: weight,
                expectedReturn: asset.expectedReturn,
                volatility: asset.volatility
            };
        });

        // Mock Covariance Matrix for MVP (Assumes 0 correlation between assets for simplicity)
        // In Prod: Fetch this from `CovarianceMatrix` MongoDB collection updated nightly
        const mockCovMatrix: Record<string, any> = {};
        for (const a1 of mptAssets) {
            mockCovMatrix[a1.symbol] = {};
            for (const a2 of mptAssets) {
                // Perfect correlation with self (variance), 0 with others
                mockCovMatrix[a1.symbol][a2.symbol] = a1.symbol === a2.symbol ? (a1.volatility * a1.volatility) : 0.02; 
            }
        }

        const expectedReturn = calculatePortfolioExpectedReturn(mptAssets);
        const variance = calculatePortfolioVariance(mptAssets, mockCovMatrix);
        const sharpeRatio = calculateSharpeRatio(expectedReturn, variance, APP_CONFIG.RISK_FREE_RATE);
        const divScore = calculateDiversificationScore(mptAssets, sectorWeights);

        // Determine Risk Profile Label based on Volatility
        const portfolioStdDev = Math.sqrt(variance);
        let riskLabel = "Moderate";
        if (portfolioStdDev < 0.10) riskLabel = "Conservative";
        if (portfolioStdDev > 0.20) riskLabel = "Aggressive";

        return NextResponse.json({
            success: true,
            analytics: {
                totalValue: totalPortfolioValue,
                expectedReturnPercent: expectedReturn * 100,
                sharpeRatio: Number(sharpeRatio.toFixed(2)),
                diversificationScore: divScore,
                riskProfile: riskLabel,
                sectorAllocations: sectorWeights,
            }
        });

    } catch (error: any) {
        console.error("Portfolio Analytics Error:", error);
        return NextResponse.json({ error: "Failed to generate analytics" }, { status: 500 });
    }
}
