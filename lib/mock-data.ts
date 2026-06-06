export interface Stock {
    id: string;
    symbol: string;
    name: string;
    logo: string;
    price: number;
    change: number;
    changePercent: number;
    marketCap: number;
    volume: number;
    high52w: number;
    low52w: number;
    pe: number;
    eps: number;
    dividend: number;
    sector: string;
    risk: "Low" | "Medium" | "High";
    growthScore: number;
    aiRecommendation: "Strong Buy" | "Buy" | "Hold" | "Risky";
    description: string;
    history: { date: string; price: number }[];
}

export interface PortfolioHolding {
    stockId: string;
    symbol: string;
    name: string;
    shares: number;
    avgPrice: number;
    currentPrice: number;
}

export interface Activity {
    id: string;
    type: "buy" | "sell" | "dividend";
    symbol: string;
    name: string;
    shares: number;
    price: number;
    date: string;
}

export interface Lesson {
    id: string;
    title: string;
    description: string;
    category: string;
    duration: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    icon: string;
    content: string;
}

function generateHistory(basePrice: number, days: number = 90): { date: string; price: number }[] {
    const history: { date: string; price: number }[] = [];
    let price = basePrice * 0.85;
    for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        price = price + (Math.random() - 0.45) * (basePrice * 0.02);
        price = Math.max(price, basePrice * 0.6);
        history.push({
            date: date.toISOString().split("T")[0],
            price: Math.round(price * 100) / 100,
        });
    }
    return history;
}

export const stocks: Stock[] = [
    {
        id: "1", symbol: "AAPL", name: "Apple Inc.", logo: "🍎",
        price: 189.84, change: 2.45, changePercent: 1.31, marketCap: 2.95e12, volume: 54.2e6,
        high52w: 199.62, low52w: 143.90, pe: 31.2, eps: 6.08, dividend: 0.52,
        sector: "Technology", risk: "Low", growthScore: 85, aiRecommendation: "Strong Buy",
        description: "Apple designs, manufactures and markets smartphones, personal computers, tablets, wearables and accessories.",
        history: generateHistory(189.84),
    },
    {
        id: "2", symbol: "MSFT", name: "Microsoft Corp.", logo: "🪟",
        price: 378.91, change: 4.12, changePercent: 1.10, marketCap: 2.81e12, volume: 22.1e6,
        high52w: 384.30, low52w: 275.37, pe: 35.8, eps: 10.58, dividend: 0.75,
        sector: "Technology", risk: "Low", growthScore: 88, aiRecommendation: "Strong Buy",
        description: "Microsoft develops and supports software, services, devices and solutions worldwide.",
        history: generateHistory(378.91),
    },
    {
        id: "3", symbol: "GOOGL", name: "Alphabet Inc.", logo: "🔍",
        price: 141.80, change: -0.95, changePercent: -0.67, marketCap: 1.77e12, volume: 25.8e6,
        high52w: 153.78, low52w: 102.21, pe: 25.4, eps: 5.58, dividend: 0,
        sector: "Technology", risk: "Low", growthScore: 82, aiRecommendation: "Buy",
        description: "Alphabet is the parent company of Google, specializing in internet-related services and products.",
        history: generateHistory(141.80),
    },
    {
        id: "4", symbol: "AMZN", name: "Amazon.com Inc.", logo: "📦",
        price: 178.25, change: 3.67, changePercent: 2.10, marketCap: 1.85e12, volume: 48.9e6,
        high52w: 185.10, low52w: 118.35, pe: 62.1, eps: 2.87, dividend: 0,
        sector: "Consumer Cyclical", risk: "Medium", growthScore: 90, aiRecommendation: "Strong Buy",
        description: "Amazon is a multinational technology company focusing on e-commerce, cloud computing, and AI.",
        history: generateHistory(178.25),
    },
    {
        id: "5", symbol: "TSLA", name: "Tesla Inc.", logo: "⚡",
        price: 248.42, change: -5.30, changePercent: -2.09, marketCap: 789e9, volume: 112e6,
        high52w: 299.29, low52w: 152.37, pe: 78.4, eps: 3.17, dividend: 0,
        sector: "Automotive", risk: "High", growthScore: 75, aiRecommendation: "Risky",
        description: "Tesla designs, develops, manufactures and sells fully electric vehicles and energy solutions.",
        history: generateHistory(248.42),
    },
    {
        id: "6", symbol: "NVDA", name: "NVIDIA Corp.", logo: "🎮",
        price: 495.22, change: 12.80, changePercent: 2.65, marketCap: 1.22e12, volume: 42.5e6,
        high52w: 505.48, low52w: 222.97, pe: 65.3, eps: 7.58, dividend: 0.16,
        sector: "Technology", risk: "Medium", growthScore: 95, aiRecommendation: "Strong Buy",
        description: "NVIDIA designs GPUs for gaming, professional visualization, data centers and automotive markets.",
        history: generateHistory(495.22),
    },
    {
        id: "7", symbol: "JPM", name: "JPMorgan Chase", logo: "🏦",
        price: 172.30, change: 1.85, changePercent: 1.09, marketCap: 497e9, volume: 9.2e6,
        high52w: 175.20, low52w: 128.30, pe: 11.2, eps: 15.38, dividend: 4.2,
        sector: "Financial Services", risk: "Low", growthScore: 70, aiRecommendation: "Buy",
        description: "JPMorgan Chase is one of the world's largest banks offering investment banking and financial services.",
        history: generateHistory(172.30),
    },
    {
        id: "8", symbol: "JNJ", name: "Johnson & Johnson", logo: "💊",
        price: 156.74, change: 0.42, changePercent: 0.27, marketCap: 378e9, volume: 6.8e6,
        high52w: 175.97, low52w: 143.13, pe: 10.8, eps: 14.51, dividend: 3.80,
        sector: "Healthcare", risk: "Low", growthScore: 60, aiRecommendation: "Hold",
        description: "Johnson & Johnson researches, develops, manufactures and sells healthcare products worldwide.",
        history: generateHistory(156.74),
    },
    {
        id: "9", symbol: "V", name: "Visa Inc.", logo: "💳",
        price: 275.50, change: 2.10, changePercent: 0.77, marketCap: 564e9, volume: 7.1e6,
        high52w: 290.96, low52w: 227.10, pe: 30.5, eps: 9.03, dividend: 1.80,
        sector: "Financial Services", risk: "Low", growthScore: 78, aiRecommendation: "Buy",
        description: "Visa operates a global payments technology platform connecting consumers and merchants worldwide.",
        history: generateHistory(275.50),
    },
    {
        id: "10", symbol: "META", name: "Meta Platforms", logo: "👤",
        price: 353.96, change: 7.22, changePercent: 2.08, marketCap: 908e9, volume: 18.3e6,
        high52w: 358.20, low52w: 198.05, pe: 28.9, eps: 12.25, dividend: 0,
        sector: "Technology", risk: "Medium", growthScore: 86, aiRecommendation: "Buy",
        description: "Meta builds technologies that help people connect through augmented and virtual reality platforms.",
        history: generateHistory(353.96),
    },
    {
        id: "11", symbol: "DIS", name: "Walt Disney Co.", logo: "🏰",
        price: 95.20, change: -1.15, changePercent: -1.19, marketCap: 174e9, volume: 11.2e6,
        high52w: 123.74, low52w: 78.73, pe: 68.2, eps: 1.40, dividend: 0,
        sector: "Entertainment", risk: "Medium", growthScore: 55, aiRecommendation: "Hold",
        description: "Walt Disney operates as an entertainment company with theme parks, media networks, and streaming.",
        history: generateHistory(95.20),
    },
    {
        id: "12", symbol: "NFLX", name: "Netflix Inc.", logo: "🎬",
        price: 485.60, change: 8.90, changePercent: 1.87, marketCap: 213e9, volume: 5.4e6,
        high52w: 493.20, low52w: 344.73, pe: 45.2, eps: 10.75, dividend: 0,
        sector: "Entertainment", risk: "Medium", growthScore: 80, aiRecommendation: "Buy",
        description: "Netflix provides subscription video streaming services with a vast library of original content.",
        history: generateHistory(485.60),
    },
];

export const portfolioHoldings: PortfolioHolding[] = [
    { stockId: "1", symbol: "AAPL", name: "Apple Inc.", shares: 5.5, avgPrice: 175.20, currentPrice: 189.84 },
    { stockId: "2", symbol: "MSFT", name: "Microsoft Corp.", shares: 2.3, avgPrice: 350.00, currentPrice: 378.91 },
    { stockId: "6", symbol: "NVDA", name: "NVIDIA Corp.", shares: 1.8, avgPrice: 420.50, currentPrice: 495.22 },
    { stockId: "4", symbol: "AMZN", name: "Amazon.com Inc.", shares: 3.2, avgPrice: 155.00, currentPrice: 178.25 },
    { stockId: "9", symbol: "V", name: "Visa Inc.", shares: 4.0, avgPrice: 260.30, currentPrice: 275.50 },
    { stockId: "7", symbol: "JPM", name: "JPMorgan Chase", shares: 6.5, avgPrice: 155.80, currentPrice: 172.30 },
];

export const recentActivity: Activity[] = [
    { id: "a1", type: "buy", symbol: "NVDA", name: "NVIDIA Corp.", shares: 0.5, price: 490.10, date: "2026-02-12" },
    { id: "a2", type: "buy", symbol: "AAPL", name: "Apple Inc.", shares: 1.0, price: 187.50, date: "2026-02-11" },
    { id: "a3", type: "sell", symbol: "TSLA", name: "Tesla Inc.", shares: 2.0, price: 252.80, date: "2026-02-10" },
    { id: "a4", type: "dividend", symbol: "JPM", name: "JPMorgan Chase", shares: 6.5, price: 1.05, date: "2026-02-09" },
    { id: "a5", type: "buy", symbol: "AMZN", name: "Amazon.com Inc.", shares: 0.8, price: 176.30, date: "2026-02-08" },
    { id: "a6", type: "buy", symbol: "MSFT", name: "Microsoft Corp.", shares: 0.3, price: 375.20, date: "2026-02-07" },
];

export const portfolioHistory = (() => {
    const data: { date: string; value: number }[] = [];
    let value = 4200;
    for (let i = 90; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        value = value + (Math.random() - 0.42) * 80;
        value = Math.max(value, 3500);
        data.push({
            date: date.toISOString().split("T")[0],
            value: Math.round(value * 100) / 100,
        });
    }
    return data;
})();

export const lessons: Lesson[] = [
    {
        id: "l1",
        title: "What is Fractional Investing?",
        description: "Learn how you can own a piece of any stock, even expensive ones, starting from just $1.",
        category: "Basics",
        duration: "5 min",
        difficulty: "Beginner",
        icon: "📊",
        content: `
## Introduction to Fractional Investing

Fractional investing is a way to buy a portion of a share of stock or an ETF (Exchange-Traded Fund) rather than the entire share. This allows you to invest in expensive companies like Amazon or Google with as little as $1.

### How it Works
Traditionally, if a stock cost $3,000 per share, you would need at least $3,000 to invest. With fractional shares, you can decide how much money you want to invest (e.g., $50), and the broker will allocate you the corresponding fraction of the share (e.g., 0.016 shares).

### Benefits
1. **Accessibility**: Start investing with small amounts of money.
2. **Diversification**: Spread your capital across many different stocks instead of just one or two.
3. ** Dollar-Cost Averaging**: Easier to invest a fixed amount regularly.

### Dividends
Yes! You still earn dividends on fractional shares, proportional to the fraction you own.
        `
    },
    {
        id: "l2",
        title: "Understanding Stock Prices",
        description: "Discover what makes stock prices go up and down, and how market forces work.",
        category: "Basics",
        duration: "8 min",
        difficulty: "Beginner",
        icon: "📈",
        content: `
## What Determines a Stock Price?

Stock prices are determined by supply and demand in the market.

### Key Factors
* **Earnings Reports**: How much profit the company is making.
* **Economic Indicators**: Inflation, interest rates, and GDP growth.
* **Sentiment**: How investors *feel* about the company's future.

### Market Cap
Price is just one part of the story. The **Market Capitalization** (Market Cap) is the total value of the company, calculated as:
\`Market Cap = Share Price × Total Number of Shares\`
        `
    },
    {
        id: "l3",
        title: "Risk vs. Reward",
        description: "Every investment has risk. Learn how to balance potential gains with possible losses.",
        category: "Strategy",
        duration: "10 min",
        difficulty: "Beginner",
        icon: "⚖️",
        content: `
## The Risk/Reward Trade-off

In investing, higher potential returns usually come with higher risk.

### Types of Risk
* **Market Risk**: The risk of the overall market declining.
* **Company Risk**: The risk of a specific company failing.
* **Inflation Risk**: The risk that your money loses purchasing power over time.

### Managing Risk
You cannot eliminate risk, but you can manage it through **diversification** and a long-time horizon.
        `
    },
    {
        id: "l4",
        title: "Building a Diversified Portfolio",
        description: "Don't put all your eggs in one basket. Learn the art of diversification.",
        category: "Strategy",
        duration: "12 min",
        difficulty: "Intermediate",
        icon: "🧺",
        content: `
## The Art of Diversification

Diversification is the cornerstone of successful long-term investing. It's a risk management strategy that involves spreading your investments across different assets, sectors, and geographies to reduce the impact of any single investment's poor performance on your overall portfolio.

### Why Diversification Matters

**The Core Principle**: Don't put all your eggs in one basket. If you invest all your money in a single stock and that company fails, you could lose everything. By diversifying, you protect yourself from catastrophic losses.

**Real-World Example**: During the 2008 financial crisis, investors who were heavily concentrated in financial stocks lost 50-80% of their portfolio value. Those with diversified portfolios across multiple sectors typically lost only 30-40%, and recovered much faster.

---

## Three Pillars of Diversification

### 1. Asset Class Diversification

Spread investments across different types of assets, each with unique risk-return characteristics:

#### **Stocks (Equities)**
- **Characteristics**: High growth potential, higher volatility
- **Best For**: Long-term wealth building (10+ years)
- **Typical Allocation**: 60-80% for aggressive investors, 40-60% for moderate

#### **Bonds (Fixed Income)**
- **Characteristics**: Stable income, lower volatility
- **Best For**: Capital preservation, income generation
- **Typical Allocation**: 20-40% for moderate investors, 40-60% for conservative

#### **Real Estate**
- **Characteristics**: Tangible assets, inflation hedge
- **Best For**: Diversification, passive income
- **Typical Allocation**: 5-15% through REITs or direct ownership

#### **Cash & Equivalents**
- **Characteristics**: Highest liquidity, lowest returns
- **Best For**: Emergency fund, short-term goals
- **Typical Allocation**: 5-10% for liquidity needs

#### **Alternative Assets**
- **Examples**: Commodities (gold, oil), Cryptocurrencies, Private equity
- **Characteristics**: Low correlation with traditional assets
- **Typical Allocation**: 0-10% for sophisticated investors

---

### 2. Sector Diversification

Within stocks, spread across different industries to avoid sector-specific risks:

| Sector | Examples | Risk Level | Growth Potential |
|--------|----------|------------|------------------|
| **Technology** | Apple, Microsoft, Google | Medium-High | High |
| **Healthcare** | Johnson & Johnson, Pfizer | Low-Medium | Medium-High |
| **Financials** | JPMorgan, Visa | Medium | Medium |
| **Consumer Staples** | Procter & Gamble, Coca-Cola | Low | Low-Medium |
| **Energy** | ExxonMobil, Chevron | High | Medium |
| **Industrials** | Boeing, Caterpillar | Medium | Medium |
| **Utilities** | NextEra Energy, Duke Energy | Low | Low |

**Strategy**: Aim for exposure to at least 5-7 different sectors to balance growth and stability.

---

### 3. Geographic Diversification

Don't limit yourself to your home country. Global diversification reduces country-specific risks:

#### **Developed Markets**
- **Examples**: US (60%), Europe (20%), Japan (10%)
- **Characteristics**: Stable economies, mature companies
- **Risk**: Lower volatility, moderate growth

#### **Emerging Markets**
- **Examples**: China, India, Brazil (10%)
- **Characteristics**: Rapid growth, higher volatility
- **Risk**: Political instability, currency fluctuations

**Why It Matters**: When the US market is down, European or Asian markets might be up, balancing your returns.

---

## Practical Portfolio Examples

### Conservative Portfolio (Age 55+, Low Risk Tolerance)
- **40%** US Stocks (Large-cap, dividend-paying)
- **30%** Bonds (Government & Investment-grade corporate)
- **15%** International Stocks (Developed markets)
- **10%** Real Estate (REITs)
- **5%** Cash

**Goal**: Capital preservation with modest growth

---

### Moderate Portfolio (Age 35-55, Medium Risk Tolerance)
- **50%** US Stocks (Mix of large, mid, small-cap)
- **20%** International Stocks (Developed + Emerging)
- **20%** Bonds (Mix of government & corporate)
- **5%** Real Estate (REITs)
- **5%** Alternatives (Gold, commodities)

**Goal**: Balanced growth and income

---

### Aggressive Portfolio (Age 20-35, High Risk Tolerance)
- **60%** US Stocks (Growth + Value mix)
- **25%** International Stocks (Higher emerging market exposure)
- **10%** Alternatives (Crypto, commodities, growth sectors)
- **5%** Bonds (Minimal, for stability)

**Goal**: Maximum long-term growth

---

## The Easy Way: Index Funds & ETFs

For most investors, the simplest path to instant diversification is through **Exchange-Traded Funds (ETFs)** and **Index Funds**.

### Popular Diversification ETFs

| ETF | What It Tracks | Diversification Level |
|-----|----------------|----------------------|
| **SPY** | S&P 500 (500 largest US companies) | High (US only) |
| **VTI** | Total US Stock Market (3,500+ stocks) | Very High (US only) |
| **VXUS** | Total International Stock Market | Very High (Non-US) |
| **AGG** | US Bond Market | High (Bonds) |
| **VT** | Total World Stock Market | Extreme (Global) |

**One-Fund Solution**: Investing in **VT** (Vanguard Total World Stock) gives you exposure to 9,000+ stocks across 50+ countries in a single purchase!

---

## Rebalancing: Maintaining Your Strategy

Over time, some investments grow faster than others, throwing off your target allocation.

### Example:
- **Original Allocation**: 60% stocks, 40% bonds
- **After 1 Year**: Stocks grew 20%, bonds grew 5%
- **New Allocation**: 65% stocks, 35% bonds

**Action**: Sell 5% of stocks and buy bonds to return to 60/40.

**Frequency**: Rebalance annually or when allocation drifts 5%+ from target.

---

## Common Diversification Mistakes

❌ **Over-Diversification**: Owning 100+ individual stocks dilutes returns without added benefit  
✅ **Sweet Spot**: 20-30 stocks or 5-10 ETFs provide optimal diversification

❌ **False Diversification**: Owning 10 tech stocks isn't diversified (all same sector)  
✅ **True Diversification**: Mix of sectors, asset classes, geographies

❌ **Ignoring Correlation**: Owning similar assets that move together  
✅ **Low Correlation**: Combine assets that don't move in lockstep

---

## Key Takeaways

1. **Diversification reduces risk** without necessarily reducing returns
2. **Spread across asset classes, sectors, and geographies** for maximum protection
3. **ETFs and index funds** make diversification simple and affordable
4. **Rebalance regularly** to maintain your target allocation
5. **Your age and risk tolerance** should guide your diversification strategy
6. **Start simple** with broad market ETFs, then refine as you learn

> **Remember**: Diversification doesn't guarantee profits or prevent losses, but it's the closest thing to a "free lunch" in investing—reducing risk without sacrificing expected returns.
        `
    },
    {
        id: "l5",
        title: "Reading Financial Statements",
        description: "Understand the basics of balance sheets, income statements, and cash flow.",
        category: "Analysis",
        duration: "15 min",
        difficulty: "Intermediate",
        icon: "📋",
        content: `
## Financial Statements 101

Three key documents tell you the financial health of a company:

1. **Income Statement**: Shows revenue, expenses, and profit (Net Income) over a period.
2. **Balance Sheet**: A snapshot of what the company owns (Assets) and what it owes (Liabilities) at a specific moment.
3. **Cash Flow Statement**: Tracks the actual cash entering and leaving the company.
        `
    },
    {
        id: "l6",
        title: "What is P/E Ratio?",
        description: "One of the most important metrics to evaluate if a stock is overpriced or a bargain.",
        category: "Analysis",
        duration: "7 min",
        difficulty: "Beginner",
        icon: "🔢",
        content: `
## Price-to-Earnings (P/E) Ratio

The P/E ratio measures a company's current share price relative to its per-share earnings.

### Formula
\`P/E = Share Price / Earnings Per Share (EPS)\`

### How to Use It
* **High P/E**: Investors expect high growth in the future, or the stock might be overvalued.
* **Low P/E**: The company might be undervalued, or investors are pessimistic about its future.
* **Compare**: Always compare P/E ratios with other companies in the *same industry*.
        `
    },
    {
        id: "l7",
        title: "Dollar-Cost Averaging",
        description: "A simple strategy to reduce the impact of volatility on your investments.",
        category: "Strategy",
        duration: "6 min",
        difficulty: "Beginner",
        icon: "💰",
        content: `
## Dollar-Cost Averaging (DCA)

DCA is the strategy of investing the same amount of money at regular intervals (e.g., $100 every month), regardless of the share price.

### Why it Works
* **Removes Emotion**: You invest automatically without trying to "time the market".
* **Buys More Low**: When prices are low, your $100 buys more shares.
* **Buys Less High**: When prices are high, your $100 buys fewer shares.

Over time, this often lowers your average cost per share.
        `
    },
    {
        id: "l8",
        title: "Understanding Market Cycles",
        description: "Markets go through boom and bust cycles. Learn how to navigate them.",
        category: "Advanced",
        duration: "20 min",
        difficulty: "Advanced",
        icon: "🔄",
        content: `
## Market Cycles

Markets naturally move in cycles of expansion and contraction.

### Phases
1. **Accumulation**: Smart money starts buying after a crash.
2. **Mark-Up (Bull Market)**: Prices rise, public jumps in.
3. **Distribution**: Smart money starts selling.
4. **Mark-Down (Bear Market)**: Prices fall, panic selling occurs.

Understanding where we are in the cycle can help manage expectations, though timing it perfectly is nearly impossible.
        `
    },
    {
        id: "l9",
        title: "Introduction to ETFs",
        description: "Exchange-traded funds let you invest in a basket of stocks at once. Learn how.",
        category: "Basics",
        duration: "8 min",
        difficulty: "Beginner",
        icon: "📦",
        content: `
## What is an ETF?

An ETF (Exchange-Traded Fund) is a type of investment fund that is traded on stock exchanges, much like stocks.

### Key Features
* **Basket of Assets**: An ETF holds multiple underlying assets (stocks, commodities, or bonds).
* **Tradable**: You can buy and sell them throughout the trading day.
* **Low Fees**: Generally have lower expense ratios than mutual funds.

Popular ETFs include **SPY** (tracks S&P 500) and **QQQ** (tracks Nasdaq 100).
        `
    },
    {
        id: "l10",
        title: "The Power of Compound Interest",
        description: "See how starting early and reinvesting your earnings can grow your wealth exponentially.",
        category: "Basics",
        duration: "6 min",
        difficulty: "Beginner",
        icon: "🌱",
        content: `
## Reinvesting Your Wealth: Compound Interest

Compound interest is the interest you earn on interest. It is one of the most powerful concepts in personal finance, often described as a snowball rolling down a hill.

### How Compounding Works
When you invest, your money earns returns. If you leave those returns invested, they will earn returns of their own in the next period. 

* **Simple Interest**: You earn returns only on your initial principal.
* **Compound Interest**: You earn returns on your principal AND on all accumulated returns.

### The Rule of 72
A quick way to estimate when your money will double is to divide 72 by your annual interest/growth rate:
\`Years to Double = 72 / Interest Rate\`
*Example*: At a 10% annual return, your money doubles in about 7.2 years.

### Start Early
The longer your money has to compound, the larger it grows. Investing \$100/month starting at age 20 will result in a vastly larger portfolio by age 65 than starting at age 30, even though you only contributed for 10 more years.
        `
    },
    {
        id: "l11",
        title: "Fundamental vs. Technical Analysis",
        description: "Learn how to choose stocks using company financials vs. reading stock charts.",
        category: "Analysis",
        duration: "10 min",
        difficulty: "Intermediate",
        icon: "📊",
        content: `
## Evaluating Stocks: Fundamental vs. Technical

How do you choose which stocks to buy? Analysts generally use two primary schools of thought: **Fundamental Analysis** and **Technical Analysis**.

### 1. Fundamental Analysis
Fundamental analysis focuses on determining a stock's *intrinsic value* by studying the underlying business.

* **Key Metrics**: P/E ratio, Revenue growth, Debt levels, Profit margins.
* **Goal**: Find high-quality companies that are undervalued by the market.
* **Time Horizon**: Long-term (months to years).

### 2. Technical Analysis
Technical analysis ignores the underlying business and focuses purely on *price action* and *volume* charts.

* **Key Concepts**: Support and Resistance, Moving Averages, RSI indicators.
* **Goal**: Identify short-term patterns and trends to time entry/exit points.
* **Time Horizon**: Short-term (minutes, days, or weeks).

### Combined Approach
Many successful investors use both: Fundamental analysis to choose **what** to buy, and Technical analysis to decide **when** to buy it.
        `
    },
];
