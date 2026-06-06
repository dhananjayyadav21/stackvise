"use client";

import { useEffect, useState } from "react";
import { formatPercent } from "@/lib/utils";
import { useCurrency } from "@/components/CurrencyProvider";
import {
    TrendingUp,
    TrendingDown,
    PieChart,
    Wallet,
    Target,
    Zap,
    ShieldAlert,
    ChevronRight,
    MessageSquareText,
    Activity,
    Plus,
    ArrowDownToLine,
    ArrowUpRight
} from "lucide-react";
import Link from "next/link";
import {
    AreaChart,
    Area,
    Tooltip,
    ResponsiveContainer
} from "recharts";
import { motion, Variants } from "framer-motion";

interface PortfolioItem {
    stockId: string;
    symbol: string;
    stockName: string;
    shares: number;
    averageBuyPrice: number;
    currentPrice: number;
    currentValue: number;
    gainLoss: number;
    gainLossPercent: number;
}

interface Transaction {
    _id: string;
    symbol: string;
    type: "BUY" | "SELL" | "DEPOSIT" | "WITHDRAW";
    shares?: number;
    price?: number;
    totalAmount: number;
    date: string;
}

interface DashboardData {
    balance: number;
    totalInvested: number;
    currentValue: number;
    totalGainLoss: number;
    portfolio: PortfolioItem[];
    recentActivity: Transaction[];
    oneDayReturn: number;
    oneDayPercent: number;
}

interface GoalItem {
    _id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    icon: string;
    color?: string;
}

const generateChartData = (currentValue: number, balance: number) => {
    const data = [];
    const total = currentValue + balance;
    let val = total * 0.9;
    const points = 30;

    for (let i = 0; i < points; i++) {
        val = val * (1 + (Math.random() * 0.05 - 0.01));
        if (i === points - 1) val = total;

        const d = new Date();
        d.setDate(d.getDate() - (points - 1 - i));

        data.push({
            date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: val
        });
    }
    return data;
};

// Mock goals removed.

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [goals, setGoals] = useState<GoalItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { formatPrice } = useCurrency();

    useEffect(() => {
        Promise.all([
            fetch("/api/portfolio").then(res => res.json()),
            fetch("/api/goals").then(res => res.json())
        ])
            .then(([portfolioData, goalsData]) => {
                if (!portfolioData.error) setData(portfolioData);
                if (Array.isArray(goalsData)) setGoals(goalsData);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!data) return null;

    const chartData = generateChartData(data.currentValue, data.balance);
    const totalNetWorth = data.currentValue + data.balance;
    const isPositive = data.totalGainLoss >= 0;
    const oneDayReturn = data.oneDayReturn || 0;
    const oneDayPercent = data.oneDayPercent || 0;

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 15 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
    };

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <motion.div 
                className="w-full mx-auto space-y-5"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Clean Page Header */}
                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end pb-4 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">Dashboard</h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Track, manage, and grow your wealth.</p>
                    </div>
                    <div className="flex items-center gap-3 mt-4 sm:mt-0 w-full sm:w-auto">
                        <Link href="/deposit" className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--bg-primary)] transition-colors flex items-center justify-center gap-2">
                            <ArrowDownToLine size={16} /> Add Money
                        </Link>
                        <Link href="/stocks" className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                            <ArrowUpRight size={16} strokeWidth={2.5} /> Invest Now
                        </Link>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    {/* Left Column (Hero & Holdings) */}
                    <div className="xl:col-span-8 space-y-5">
                        
                        {/* Premium Hero Portfolio Card */}
                        <motion.div variants={itemVariants} className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] overflow-hidden shadow-sm">
                            <div className="p-4">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
                                    <div>
                                        <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider mb-1">Total Net Worth</p>
                                        <h2 className="text-2xl md:text-4xl font-extrabold text-[var(--text-primary)] tabular-nums tracking-tight">
                                            {formatPrice(totalNetWorth)}
                                        </h2>
                                    </div>
                                    <div className="flex gap-6">
                                        <div>
                                            <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider mb-1">1D Returns</p>
                                            <p className={`font-bold tabular-nums flex items-center gap-1 ${oneDayReturn >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                                {oneDayReturn >= 0 ? '+' : '-'}{formatPrice(Math.abs(oneDayReturn))} ({formatPercent(oneDayPercent)})
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider mb-1">Total Returns</p>
                                            <p className={`font-bold tabular-nums flex items-center gap-1 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                                                {isPositive ? '+' : '-'}{formatPrice(Math.abs(data.totalGainLoss))}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="h-[200px] w-full -ml-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartData}>
                                            <defs>
                                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <Tooltip
                                                contentStyle={{
                                                    background: "var(--bg-card)",
                                                    border: "1px solid var(--border-color)",
                                                    borderRadius: "8px",
                                                    color: "var(--text-primary)",
                                                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)"
                                                }}
                                                itemStyle={{ color: "var(--text-primary)", fontWeight: "bold" }}
                                                formatter={(value: any) => [formatPrice(value || 0), "Value"]}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="value"
                                                stroke={isPositive ? "#10b981" : "#ef4444"}
                                                strokeWidth={2}
                                                fill="url(#colorValue)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </motion.div>

                        {/* Top Holdings */}
                        <motion.div variants={itemVariants} className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] overflow-hidden shadow-sm">
                            <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center">
                                <h3 className="font-bold text-xs text-[var(--text-primary)] flex items-center gap-2">
                                    <Activity size={16} className="text-emerald-500" /> Holdings
                                </h3>
                                <Link href="/portfolio" className="text-xs font-bold text-indigo-500 hover:text-indigo-600 transition-colors">
                                    View All
                                </Link>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left">
                                    <thead className="text-[10px] text-[var(--text-secondary)] uppercase bg-[var(--bg-sidebar)] border-b border-[var(--border-color)] tracking-wider">
                                        <tr>
                                            <th className="px-4 py-3 font-bold">Asset</th>
                                            <th className="px-4 py-3 font-bold">Qty</th>
                                            <th className="px-4 py-3 font-bold text-right">LTP</th>
                                            <th className="px-4 py-3 font-bold text-right">Current Value</th>
                                            <th className="px-4 py-3 font-bold text-right">P&L</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-color)] font-medium text-[var(--text-primary)]">
                                        {data.portfolio.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-[var(--text-secondary)]">
                                                    No investments yet. Start building your portfolio today.
                                                </td>
                                            </tr>
                                        ) : (
                                            data.portfolio.map((item) => (
                                                <tr key={item.stockId} className="hover:bg-[var(--bg-primary)]/50 transition-colors group cursor-pointer" onClick={() => window.location.href=`/stocks/${item.stockId}`}>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-[var(--bg-primary)] flex items-center justify-center font-bold text-xs border border-[var(--border-color)]">
                                                                {item.symbol[0]}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold block">{item.symbol}</span>
                                                                <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">Equity</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 font-mono">{item.shares.toFixed(4)}</td>
                                                    <td className="px-4 py-3 text-right tabular-nums">{formatPrice(item.currentPrice)}</td>
                                                    <td className="px-4 py-3 text-right tabular-nums font-bold">{formatPrice(item.currentValue)}</td>
                                                    <td className={`px-4 py-3 text-right tabular-nums font-bold ${item.gainLoss >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                                                        {item.gainLoss >= 0 ? "+" : ""}{formatPrice(item.gainLoss)}
                                                        <span className="block text-[10px] opacity-80 mt-0.5">({item.gainLossPercent.toFixed(2)}%)</span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column (Widgets) */}
                    <div className="xl:col-span-4 space-y-5">
                        
                        {/* Allocations & Balances */}
                        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                                <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5"><Wallet size={12}/> Wallet Balance</p>
                                <p className="text-base font-extrabold text-[var(--text-primary)] tabular-nums">{formatPrice(data.balance)}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                                <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5"><PieChart size={12}/> Invested Value</p>
                                <p className="text-base font-extrabold text-[var(--text-primary)] tabular-nums">{formatPrice(data.totalInvested)}</p>
                            </div>
                        </motion.div>

                        {/* Goal Tracker Widget */}
                        <motion.div variants={itemVariants} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                            <h3 className="font-bold text-[10px] mb-3 flex items-center justify-between text-[var(--text-primary)]">
                                <span className="flex items-center gap-2"><Target size={14} className="text-indigo-500" /> Goal Progress</span>
                                <Plus size={14} className="text-[var(--text-secondary)] hover:text-indigo-500 transition-colors cursor-pointer" />
                            </h3>
                            <div className="space-y-3">
                                {goals.length === 0 ? (
                                    <div className="p-3 text-center text-[10px] text-[var(--text-secondary)]">No goals set yet.</div>
                                ) : (
                                    goals.slice(0, 3).map((goal, index) => {
                                        const colors = ["bg-indigo-500", "bg-emerald-500", "bg-purple-500"];
                                        const color = colors[index % colors.length];
                                        return (
                                            <div key={goal._id} className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                                <div className="flex justify-between text-[10px] mb-2">
                                                    <span className="font-bold text-[var(--text-primary)]">{goal.name}</span>
                                                    <span className="text-[var(--text-secondary)] font-bold">{Math.round((goal.currentAmount/goal.targetAmount)*100) || 0}%</span>
                                                </div>
                                                <div className="h-1 w-full bg-[var(--border-color)] rounded-full overflow-hidden mb-2">
                                                    <div className={`h-full ${color} rounded-full`} style={{ width: `${Math.min((goal.currentAmount/goal.targetAmount)*100, 100)}%` }}></div>
                                                </div>
                                                <p className="text-[10px] text-[var(--text-secondary)] font-bold text-right tabular-nums">{formatPrice(goal.currentAmount)} <span className="opacity-50">/ {formatPrice(goal.targetAmount)}</span></p>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </motion.div>

                        {/* Health Score */}
                        <motion.div variants={itemVariants} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                            <h3 className="font-bold text-[10px] mb-3 flex items-center gap-2 text-[var(--text-primary)]">
                                <ShieldAlert size={14} className="text-amber-500" /> Risk & Diversification
                            </h3>
                            <div className="space-y-5">
                                <div>
                                    <div className="flex justify-between text-[10px] mb-2">
                                        <span className="text-[var(--text-secondary)] font-bold uppercase tracking-wider">Health Score</span>
                                        <span className="text-emerald-500 font-bold">Excellent (8.5/10)</span>
                                    </div>
                                    <div className="h-2 w-full bg-[var(--border-color)] rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <div className="flex justify-between text-[10px]">
                                        <span className="text-[var(--text-secondary)] font-bold uppercase tracking-wider">Risk Profile</span>
                                        <span className="text-[var(--text-primary)] font-bold">Moderate</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* AI Advisor Prompt */}
                        <motion.div variants={itemVariants} className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 relative overflow-hidden group cursor-pointer hover:border-indigo-500/40 transition-colors">
                            <div className="absolute right-0 top-0 opacity-5 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                                <MessageSquareText size={80} className="text-indigo-500" />
                            </div>
                            <div className="relative z-10">
                                <h3 className="font-bold text-[11px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1 flex items-center gap-1.5">
                                    <Zap size={14} /> AI Advisor Insights
                                </h3>
                                <p className="text-[10px] text-[var(--text-secondary)] mb-3 leading-relaxed font-medium">
                                    Based on your current holdings, rebalancing 15% towards Tech could improve your Sharpe ratio.
                                </p>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1 group-hover:gap-2 transition-all">
                                    Analyze Portfolio <ChevronRight size={12} />
                                </span>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </motion.div>
        </div>
    );
}
