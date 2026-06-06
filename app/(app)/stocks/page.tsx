"use client";

import { useEffect, useState } from "react";
import { formatPercent } from "@/lib/utils";
import { useCurrency } from "@/components/CurrencyProvider";
import Link from "next/link";
import {
    Search, TrendingUp, TrendingDown, Filter, Plus, ShoppingCart, Loader2, CheckCircle2,
    ChevronRight, Activity, Zap, BarChart2, Star
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Stock {
    _id: string;
    id?: string;
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    marketCap: number;
    volume: number;
    sector: string;
    risk: string;
    logo: string;
    aiRecommendation: string;
}

export default function MarketDiscoveryPage() {
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const { formatPrice, currency } = useCurrency();

    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        fetch("/api/stocks").then(res => res.json()).then(data => { setStocks(data); setLoading(false); }).catch(() => setLoading(false));
        const fetchUserData = () => {
            fetch("/api/auth/me").then(res => res.json()).then(data => {
                if (data.user) setIsAdmin(data.user.role === "admin");
            }).catch(() => { });
        };
        fetchUserData();
    }, []);

    // Derived Categorizations
    const topGainers = [...stocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 4);
    const topLosers = [...stocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, 4);
    const mostActive = [...stocks].sort((a, b) => b.volume - a.volume).slice(0, 4);
    
    // Quick search filter
    const searchResults = searchQuery ? stocks.filter(stock => 
        stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
        stock.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) : [];

    const StockCard = ({ stock }: { stock: Stock }) => (
        <Link href={`/stocks/${stock._id}`} className="block min-w-[240px] w-full snap-center">
            <Card className="hover:border-emerald-500/30 hover:bg-[var(--bg-primary)]/50 transition-all cursor-pointer h-full flex flex-col group bg-[var(--bg-card)] border-[var(--border-color)]">
                <CardContent className="p-4 flex flex-col justify-between h-full">
                    <div>
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-base">
                                    {stock.logo}
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-[var(--text-primary)] group-hover:text-emerald-500 transition-colors">{stock.symbol}</h3>
                                    <p className="text-[10px] text-[var(--text-secondary)] truncate max-w-[120px]">{stock.name}</p>
                                </div>
                            </div>
                        </div>
                        <div className="mt-2">
                            <div className="text-lg font-extrabold text-[var(--text-primary)] tabular-nums mb-0.5">{formatPrice(stock.price)}</div>
                            <div className={`flex items-center gap-1 text-[11px] font-bold tabular-nums ${stock.changePercent >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                                {stock.changePercent >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                {formatPrice(Math.abs(stock.change))} ({formatPercent(stock.changePercent)})
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );

    if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <div className="w-full mx-auto space-y-6">
                
                {/* Clean Header & Search */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">Market Discovery</h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Explore top performers and trending sectors.</p>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={14} />
                            <input 
                                type="text" 
                                placeholder="Search any stock..." 
                                value={searchQuery} 
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] outline-none focus:border-emerald-500 transition-all font-bold text-[10px] shadow-sm" 
                            />
                        </div>
                        {isAdmin && (
                            <Link href="/admin/stocks/new">
                                <Button className="rounded-xl h-9 text-[10px] px-4 bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-primary)]"><Plus size={14} className="mr-1.5" /> Add Stock</Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Search Results Overlay (If Searching) */}
                {searchQuery ? (
                    <div className="space-y-4">
                        <h2 className="text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">Search Results</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            {searchResults.map(stock => <StockCard key={stock._id} stock={stock} />)}
                            {searchResults.length === 0 && <p className="text-[var(--text-secondary)] py-10 col-span-full text-xs">No stocks found matching "{searchQuery}"</p>}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Indices / Market Overview Widget */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {['SENSEX', 'NIFTY 50', 'BANK NIFTY', 'NIFTY IT'].map((index, i) => (
                                <div key={index} className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
                                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">{index}</p>
                                    <div className="flex items-end justify-between">
                                        <p className="font-extrabold text-[var(--text-primary)] tabular-nums">{Math.floor(20000 + (Math.random() * 50000))}</p>
                                        <p className={`text-[10px] font-bold ${i % 2 === 0 ? 'text-emerald-500' : 'text-red-500'}`}>{i % 2 === 0 ? '+' : '-'}0.{Math.floor(Math.random() * 99)}%</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Top Gainers Row */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h2 className="text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]"><TrendingUp className="text-emerald-500" size={16}/> Top Gainers</h2>
                                <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500 cursor-pointer hover:underline">See All</span>
                            </div>
                            <div className="flex overflow-x-auto gap-4 pb-2 snap-x hide-scrollbar">
                                {topGainers.map(stock => <StockCard key={stock._id} stock={stock} />)}
                            </div>
                        </div>

                        {/* Most Active Row */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h2 className="text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]"><Activity className="text-indigo-500" size={16}/> Most Active</h2>
                                <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500 cursor-pointer hover:underline">See All</span>
                            </div>
                            <div className="flex overflow-x-auto gap-4 pb-2 snap-x hide-scrollbar">
                                {mostActive.map(stock => <StockCard key={stock._id} stock={stock} />)}
                            </div>
                        </div>

                        {/* Top Losers Row */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h2 className="text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]"><TrendingDown className="text-red-500" size={16}/> Top Losers</h2>
                                <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500 cursor-pointer hover:underline">See All</span>
                            </div>
                            <div className="flex overflow-x-auto gap-4 pb-2 snap-x hide-scrollbar">
                                {topLosers.map(stock => <StockCard key={stock._id} stock={stock} />)}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
