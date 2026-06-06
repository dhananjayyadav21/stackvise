"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { formatPercent, formatCompact } from "@/lib/utils";
import { useCurrency } from "@/components/CurrencyProvider";
import { useToast } from "@/components/ToastProvider";
import { XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { ArrowLeft, TrendingUp, TrendingDown, Star, Sparkles, ShieldCheck, AlertTriangle, Calculator, Loader2, X, Brain } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Stock {
    _id: string; symbol: string; name: string; price: number; change: number; changePercent: number; marketCap: number; volume: number; high52w: number; low52w: number; pe: number; eps: number; dividend: number; sector: string; risk: "Low" | "Medium" | "High"; growthScore: number; aiRecommendation: "Strong Buy" | "Buy" | "Hold" | "Risky"; description: string; history: { date: string; price: number }[]; logo: string; userBalance?: number; userShares?: number; totalShares?: number; availableShares?: number;
}

export default function StockDetailPage() {
    const params = useParams();
    const { showToast } = useToast();
    const { formatPrice, currency } = useCurrency();

    const [stock, setStock] = useState<Stock | null>(null);
    const [loading, setLoading] = useState(true);
    const [amount, setAmount] = useState("");
    const [isTrading, setIsTrading] = useState(false);
    const [activeTab, setActiveTab] = useState<"BUY" | "SELL">("BUY");
    const [showSuggestion, setShowSuggestion] = useState(false);
    const [timeRange, setTimeRange] = useState("1Y");
    const [isInWatchlist, setIsInWatchlist] = useState(false);

    const getFilteredHistory = () => {
        if (!stock) return [];
        if (timeRange === "ALL") return stock.history;
        const now = new Date(); const cutoff = new Date();
        switch (timeRange) {
            case "1M": cutoff.setMonth(now.getMonth() - 1); break;
            case "3M": cutoff.setMonth(now.getMonth() - 3); break;
            case "6M": cutoff.setMonth(now.getMonth() - 6); break;
            case "1Y": cutoff.setFullYear(now.getFullYear() - 1); break;
            default: return stock.history;
        }
        return stock.history.filter(item => new Date(item.date) >= cutoff);
    };

    const filteredHistory = getFilteredHistory();

    const fetchStock = () => {
        fetch(`/api/stocks/${params.id}`).then(res => { if (!res.ok) throw new Error("Not found"); return res.json(); })
            .then(data => { setStock(data); setIsInWatchlist(data.isInWatchlist || false); setLoading(false); }).catch(err => { console.error(err); setLoading(false); });
    };

    const toggleWatchlist = async () => {
        if (!stock) return;
        try {
            const action = isInWatchlist ? "REMOVE" : "ADD";
            const res = await fetch("/api/watchlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stockId: stock._id, action })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to update watchlist");

            setIsInWatchlist(!isInWatchlist);
            showToast(!isInWatchlist ? "Added to watchlist" : "Removed from watchlist", "success");
        } catch (error: any) {
            showToast(error.message, "error");
        }
    };

    useEffect(() => {
        setStock(null); setLoading(true); setShowSuggestion(false); fetchStock();
        const onFocus = () => fetchStock(); window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
    }, [params.id]);

    useEffect(() => {
        if (!stock) return;
        const timer = setTimeout(() => { setShowSuggestion(true); }, 3000);
        return () => clearTimeout(timer);
    }, [stock]);

    const getAIInsights = (s: Stock) => {
        const action = s.aiRecommendation === "Strong Buy" || s.aiRecommendation === "Buy" ? "buy" : s.aiRecommendation === "Hold" ? "hold" : "caution";
        return {
            action,
            pastAnalysis: s.changePercent > 0 ? `Steady upward movement at +${s.changePercent.toFixed(1)}%. Consistent growth.` : `Dipped ${Math.abs(s.changePercent).toFixed(1)}% recently.`,
            futureOutlook: s.growthScore > 50 ? `Growth score ${s.growthScore}/100 indicates moderate to strong upside.` : `Growth score ${s.growthScore}/100 signals limited upside.`,
        };
    };

    if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;
    if (!stock) return <div className="flex flex-col items-center justify-center py-20"><p className="mb-4 text-[var(--text-secondary)]">Stock not found.</p><Link href="/stocks" className="text-emerald-500 hover:underline font-bold">Back to Market</Link></div>;

    const sharesToTrade = amount ? parseFloat(amount) / stock.price : 0;
    const simReturn1y = amount ? parseFloat(amount) * (stock.growthScore / 100) * 0.3 : 0;

    const getRecStyles = (rec: string) => {
        switch (rec) {
            case "Strong Buy": return { bg: "bg-emerald-500/10", text: "text-emerald-500", icon: ShieldCheck };
            case "Buy": return { bg: "bg-cyan-500/10", text: "text-cyan-500", icon: ShieldCheck };
            case "Hold": return { bg: "bg-amber-500/10", text: "text-amber-500", icon: AlertTriangle };
            default: return { bg: "bg-red-500/10", text: "text-red-500", icon: AlertTriangle };
        }
    };

    const recStyle = getRecStyles(stock.aiRecommendation);
    const RecIcon = recStyle.icon;
    const aiInsights = getAIInsights(stock);

    const handleTrade = async () => {
        if (!amount || parseFloat(amount) <= 0) return;
        setIsTrading(true);
        if (activeTab === "BUY" && stock.userBalance !== undefined && parseFloat(amount) > stock.userBalance) { showToast("Insufficient funds", "error"); setIsTrading(false); return; }
        if (activeTab === "SELL" && stock.userShares !== undefined && sharesToTrade > stock.userShares) { showToast("Insufficient shares", "error"); setIsTrading(false); return; }

        try {
            const res = await fetch("/api/trade", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stockId: stock._id, type: activeTab, amount: parseFloat(amount) })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Trade failed");
            showToast(`${activeTab === "BUY" ? "Bought" : "Sold"} ${data.shares.toFixed(4)} shares of ${stock.symbol}!`, "success");
            setAmount(""); fetchStock(); window.dispatchEvent(new Event("notification-update"));
        } catch (error: any) { showToast(error.message, "error"); } finally { setIsTrading(false); }
    };

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <div className="w-full mx-auto space-y-5">
                
                {/* AI Suggestion Modal */}
                {showSuggestion && (
                    <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm animate-fade-in-up">
                        <div className="bg-[var(--bg-card)] border border-indigo-500/30 rounded-xl shadow-2xl overflow-hidden">
                            <div className="p-4 bg-indigo-500/10 border-b border-indigo-500/20 flex justify-between items-center">
                                <div className="flex items-center gap-2 text-indigo-500 font-bold"><Brain size={18}/> AI Insight: {stock.symbol}</div>
                                <button onClick={() => setShowSuggestion(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={16}/></button>
                            </div>
                            <div className="p-4 space-y-4">
                                <div className="p-3 bg-[var(--bg-primary)] rounded-xl text-xs text-[var(--text-primary)] border border-[var(--border-color)]">
                                    <span className="font-bold text-cyan-500 block mb-1">Performance</span> {aiInsights.pastAnalysis}
                                </div>
                                <div className="p-3 bg-[var(--bg-primary)] rounded-xl text-xs text-[var(--text-primary)] border border-[var(--border-color)]">
                                    <span className="font-bold text-violet-500 block mb-1">Outlook</span> {aiInsights.futureOutlook}
                                </div>
                                <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold" onClick={() => { setShowSuggestion(false); setActiveTab(aiInsights.action === 'buy' ? 'BUY' : 'SELL'); }}>
                                    Trade Now
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                <Link href="/stocks" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-emerald-500 transition-colors">
                    <ArrowLeft size={16} /> Back to Market
                </Link>

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-xl shadow-sm">{stock.logo}</div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">{stock.symbol}</h1>
                                <button 
                                    onClick={toggleWatchlist}
                                    title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
                                    className={`p-1.5 rounded-lg border transition-all ${
                                        isInWatchlist 
                                            ? "border-amber-500/30 bg-amber-500/5 text-amber-500 hover:bg-amber-500/10" 
                                            : "border-[var(--border-color)] hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-amber-500"
                                    }`}
                                >
                                    <Star size={14} fill={isInWatchlist ? "currentColor" : "none"} />
                                </button>
                            </div>
                            <p className="text-[10px] text-[var(--text-secondary)] font-medium mt-0.5">{stock.name}</p>
                        </div>
                    </div>
                    <div className="flex flex-col md:items-end">
                        <div className="text-2xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]">{formatPrice(stock.price)}</div>
                        <div className={`flex items-center gap-1.5 font-bold text-[10px] tabular-nums mt-0.5 ${stock.changePercent >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                            {stock.changePercent >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                            {stock.changePercent >= 0 ? "+" : ""}{formatPrice(Math.abs(stock.change))} ({formatPercent(stock.changePercent)})
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    
                    {/* Left Col */}
                    <div className="xl:col-span-2 space-y-5">
                        {/* Interactive Chart */}
                        <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm rounded-xl overflow-hidden">
                            <CardContent className="p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-sm text-[var(--text-primary)]">Price History</h3>
                                    <div className="flex bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg p-1">
                                        {["1M", "3M", "6M", "1Y", "ALL"].map(t => (
                                            <button key={t} onClick={() => setTimeRange(t)} className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-colors ${timeRange === t ? 'bg-[var(--bg-sidebar)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="h-[280px] w-full -ml-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={filteredHistory}>
                                            <defs>
                                                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={stock.changePercent >= 0 ? "#10b981" : "#ef4444"} stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor={stock.changePercent >= 0 ? "#10b981" : "#ef4444"} stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <XAxis dataKey="date" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={30} tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, {month:'short', day:'numeric'})} />
                                            <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} width={50} domain={["auto", "auto"]} />
                                            <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: 8, color: "var(--text-primary)", fontWeight: "bold" }} itemStyle={{ color: "var(--text-primary)" }} />
                                            <Area type="monotone" dataKey="price" stroke={stock.changePercent >= 0 ? "#10b981" : "#ef4444"} strokeWidth={2.5} fill="url(#colorPrice)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Market Stats Grid */}
                        <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm rounded-xl overflow-hidden">
                            <CardContent className="p-4">
                                <h3 className="font-bold mb-4 text-sm text-[var(--text-primary)]">Market Stats</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        { label: "Market Cap", value: formatCompact(stock.marketCap) },
                                        { label: "P/E Ratio", value: stock.pe.toFixed(1) },
                                        { label: "EPS", value: `$${stock.eps.toFixed(2)}` },
                                        { label: "Dividend", value: stock.dividend > 0 ? `$${stock.dividend.toFixed(2)}` : "None" },
                                        { label: "52W High", value: formatPrice(stock.high52w) },
                                        { label: "52W Low", value: formatPrice(stock.low52w) },
                                        { label: "Volume", value: formatCompact(stock.volume) },
                                        { label: "Sector", value: stock.sector },
                                    ].map(item => (
                                        <div key={item.label} className="flex flex-col gap-0.5">
                                            <div className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">{item.label}</div>
                                            <div className="font-extrabold text-xs text-[var(--text-primary)] tabular-nums">{item.value}</div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Col (Trading & AI) */}
                    <div className="space-y-5">
                        {/* Trading Widget */}
                        <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-xl shadow-black/5 rounded-xl sticky top-24">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-4 text-emerald-500 font-bold"><Calculator size={18} /> Trade {stock.symbol}</div>
                                <div className="flex p-1 mb-4 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                                    <button onClick={() => setActiveTab("BUY")} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${activeTab === "BUY" ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}>Buy</button>
                                    <button onClick={() => setActiveTab("SELL")} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${activeTab === "SELL" ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}>Sell</button>
                                </div>
                                <div className="flex justify-between text-[10px] text-[var(--text-secondary)] mb-2 font-bold uppercase tracking-wider">
                                    {activeTab === "BUY" ? <span>Balance: <span className="text-emerald-500 tabular-nums">{formatPrice(stock.userBalance || 0)}</span></span> : <span>Owned: <span className="text-[var(--text-primary)] tabular-nums">{(stock.userShares || 0).toFixed(4)} shares</span></span>}
                                </div>
                                <div className="space-y-4">
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-bold text-sm">{currency === 'INR' ? '₹' : '$'}</span>
                                        <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full pl-7 pr-3 py-3 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] text-lg font-extrabold outline-none focus:border-emerald-500 transition-all tabular-nums placeholder:text-[var(--text-muted)]" />
                                    </div>
                                    {amount && parseFloat(amount) > 0 && (
                                        <div className="p-3 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[10px] space-y-2">
                                            <div className="flex justify-between"><span className="text-[var(--text-secondary)] font-bold">Est. Shares</span><span className="font-extrabold text-[var(--text-primary)] tabular-nums">{sharesToTrade.toFixed(4)}</span></div>
                                            {activeTab === "BUY" && <div className="flex justify-between"><span className="text-[var(--text-secondary)] font-bold">Est. 1Y Return</span><span className="font-extrabold text-emerald-500 tabular-nums">+{formatPrice(simReturn1y)}</span></div>}
                                        </div>
                                    )}
                                    <Button className={`w-full py-5 text-xs font-bold rounded-xl ${activeTab === "BUY" ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20" : "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20"}`} onClick={handleTrade} disabled={isTrading}>
                                        {isTrading ? <Loader2 className="animate-spin" /> : `${activeTab === "BUY" ? "Buy" : "Sell"} ${stock.symbol}`}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* AI Analysis Widget */}
                        <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm rounded-xl">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-3 text-indigo-500 font-bold"><Sparkles size={16} /> AI Analysis</div>
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-[10px] mb-3 ${recStyle.bg} ${recStyle.text}`}><RecIcon size={12} /> {stock.aiRecommendation}</div>
                                <p className="text-[10px] text-[var(--text-secondary)] leading-relaxed mb-4 font-medium">{stock.description}</p>
                                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Growth Score</span>
                                    <div className="flex items-center gap-1.5 font-extrabold text-amber-500 text-[10px]"><Star size={14} fill="currentColor" /> {stock.growthScore}/100</div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
