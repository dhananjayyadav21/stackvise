export const APP_CONFIG = {
    // Financial Constants
    RISK_FREE_RATE: process.env.NEXT_PUBLIC_RISK_FREE_RATE ? parseFloat(process.env.NEXT_PUBLIC_RISK_FREE_RATE) : 0.07, // 7% Default
    MINIMUM_SIP_AMOUNT: 100,
    MINIMUM_AI_INVESTMENT: 500,
    CURRENCY_CODE: "INR",
    CURRENCY_SYMBOL: "₹",
    DEFAULT_EXCHANGE_RATE_USD_TO_INR: 94, // Fallback if real-time API fails

    // Job Scheduling Defaults
    DEFAULT_SIP_EXECUTION_HOUR: 8, // 8:00 AM

    // API & UI Defaults
    DEFAULT_STOCK_INVENTORY: 1000000,

    // Pagination
    DEFAULT_PAGE_SIZE: 20
};
