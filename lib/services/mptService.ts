// Modern Portfolio Theory (MPT) Engine
// Calculates Expected Return, Variance, and Sharpe Ratios for a given portfolio.
import { APP_CONFIG } from "@/lib/config/constants";

interface Asset {
    symbol: string;
    weight: number; // 0 to 1
    expectedReturn: number; // Annualized
    volatility: number; // Standard deviation of returns
}

interface CovarianceMatrix {
    [symbolA: string]: {
        [symbolB: string]: number;
    }
}

/**
 * Calculates the Expected Return of the overall portfolio
 * E(Rp) = sum(Wi * E(Ri))
 */
export function calculatePortfolioExpectedReturn(assets: Asset[]): number {
    return assets.reduce((total, asset) => total + (asset.weight * asset.expectedReturn), 0);
}

/**
 * Calculates Portfolio Variance using the Covariance Matrix
 * Var(Rp) = sum(Wi * Wj * Cov(i, j))
 */
export function calculatePortfolioVariance(assets: Asset[], covMatrix: CovarianceMatrix): number {
    let variance = 0;
    
    for (let i = 0; i < assets.length; i++) {
        for (let j = 0; j < assets.length; j++) {
            const assetA = assets[i];
            const assetB = assets[j];
            
            // Fallback to 0 if covariance is missing between two assets
            const cov = covMatrix[assetA.symbol]?.[assetB.symbol] || 0;
            variance += assetA.weight * assetB.weight * cov;
        }
    }
    
    return variance;
}

/**
 * Calculates the Sharpe Ratio
 * Sharpe = (Expected Return - Risk Free Rate) / Standard Deviation
 */
export function calculateSharpeRatio(expectedReturn: number, variance: number, riskFreeRate: number = APP_CONFIG.RISK_FREE_RATE): number {
    if (variance <= 0) return 0;
    const stdDev = Math.sqrt(variance);
    return (expectedReturn - riskFreeRate) / stdDev;
}

/**
 * Basic Diversification Score (0-10)
 * Evaluates asset count, sector spread, and concentration risk.
 */
export function calculateDiversificationScore(assets: Asset[], sectorWeights: Record<string, number>): number {
    let score = 10;
    
    // Penalize if too few assets
    if (assets.length < 5) score -= (5 - assets.length);
    
    // Penalize high concentration in a single asset (>30% weight)
    const maxAssetWeight = Math.max(...assets.map(a => a.weight));
    if (maxAssetWeight > 0.3) score -= 2;
    if (maxAssetWeight > 0.5) score -= 2;
    
    // Penalize high concentration in a single sector (>40% weight)
    const maxSectorWeight = Math.max(...Object.values(sectorWeights));
    if (maxSectorWeight > 0.4) score -= 2;

    return Math.max(0, score);
}
