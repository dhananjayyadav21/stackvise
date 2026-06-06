"use client";

import { useEffect, useState } from "react";
import { useCurrency } from "@/components/CurrencyProvider";
import { useToast } from "@/components/ToastProvider";
import { TrendingUp, TrendingDown, EyeOff, Plus, BarChart2, BellRing } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface WatchlistStock {
    _id: string;
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    logo: string;
}

export default function WatchlistPage() {
    const [stocks, setStocks] = useState<WatchlistStock[]>([]);
    const [loading, setLoading] = useState(true);
    const { formatPrice } = useCurrency();
    const { showToast } = useToast();

    useEffect(() => {
        fetchWatchlist();
    }, []);

    const fetchWatchlist = async () => {
        try {
            const res = await fetch("/api/watchlist");
            const data = await res.json();
            if (data.success && data.watchlist.stocks) {
                setStocks(data.watchlist.stocks);
            }
        } catch (error) {
            console.error("Failed to fetch watchlist:", error);
        } finally {
            setLoading(false);
        }
    };

    const removeFromWatchlist = async (stockId: string) => {
        try {
            const res = await fetch("/api/watchlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stockId, action: "REMOVE" })
            });
            const data = await res.json();
            if (data.success) {
                setStocks(stocks.filter(s => s._id !== stockId));
                showToast("Removed from watchlist", "success");
            } else {
                throw new Error(data.error);
            }
        } catch (error: any) {
            showToast(error.message, "error");
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.3 } }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <motion.div 
                className="w-full mx-auto space-y-5"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Header */}
                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--border-color)] pb-4">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                            <BellRing className="text-amber-500" size={24} /> Watchlist
                        </h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Monitor your favorite stocks and set smart alerts.</p>
                    </div>
                    <Link href="/stocks" className="px-4 py-2 text-[10px] h-9 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5">
                        <Plus size={14} className="mr-1" /> Discover Stocks
                    </Link>
                </motion.div>

                {/* Watchlist Table */}
                <motion.div variants={itemVariants} className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] overflow-hidden shadow-sm">
                    {stocks.length === 0 ? (
                        <div className="p-16 text-center flex flex-col items-center">
                            <EyeOff size={48} className="text-[var(--text-muted)] mb-4" />
                            <h3 className="text-xl font-extrabold mb-2 text-[var(--text-primary)]">Your watchlist is empty</h3>
                            <p className="text-[var(--text-secondary)] font-medium mb-8 max-w-sm mx-auto">Keep an eye on potential investments by adding them to your watchlist.</p>
                            <Link href="/stocks" className="px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold transition-all shadow-lg shadow-indigo-500/20">
                                Browse Market
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-[10px] text-left">
                                <thead className="text-[9px] font-bold text-[var(--text-secondary)] bg-[var(--bg-sidebar)] uppercase tracking-wider border-b border-[var(--border-color)]">
                                    <tr>
                                        <th className="px-4 py-2">Asset</th>
                                        <th className="px-4 py-2 text-right">Price</th>
                                        <th className="px-4 py-2 text-right">24h Change</th>
                                        <th className="px-4 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border-color)] text-[10px]">
                                    {stocks.map((stock) => {
                                        const isPositive = stock.changePercent >= 0;
                                        return (
                                            <tr key={stock._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors group">
                                                <td className="px-4 py-2.5">
                                                    <Link href={`/stocks/${stock._id}`} className="flex items-center gap-2">
                                                        <div className="w-7 h-7 rounded-md bg-[var(--bg-primary)] flex items-center justify-center font-bold text-[10px] border border-[var(--border-color)] group-hover:border-indigo-500/50 transition-colors shadow-sm">
                                                            {stock.logo}
                                                        </div>
                                                        <div>
                                                            <div className="font-extrabold text-[var(--text-primary)]">{stock.symbol}</div>
                                                            <div className="text-[9px] font-bold text-[var(--text-secondary)]">{stock.name}</div>
                                                        </div>
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-extrabold text-[var(--text-primary)] tabular-nums">
                                                    {formatPrice(stock.price)}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className={`inline-flex items-center gap-1 font-bold px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider ${isPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                                        {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                                                        {isPositive ? "+" : ""}{stock.changePercent.toFixed(2)}%
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="flex justify-end gap-1.5">
                                                        <Link href={`/stocks/${stock._id}`} className="p-1.5 rounded-lg bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-indigo-500 border border-[var(--border-color)] hover:border-indigo-500/50 transition-all shadow-sm" title="Trade">
                                                            <BarChart2 size={12} />
                                                        </Link>
                                                        <button 
                                                            onClick={() => removeFromWatchlist(stock._id)}
                                                            className="p-1.5 rounded-lg bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-red-500 border border-[var(--border-color)] hover:border-red-500/50 transition-all shadow-sm"
                                                            title="Remove"
                                                        >
                                                            <EyeOff size={12} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </div>
    );
}
