"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatCompact } from "@/lib/utils";
import { Loader2, Plus, Search, Edit2, Trash2, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ToastProvider";

interface Stock {
    _id: string;
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    totalShares: number;
    availableShares: number;
    marketCap: number;
}

export default function AdminStocksPage() {
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const { showToast } = useToast();

    const fetchStocks = () => {
        fetch("/api/stocks")
            .then((res) => res.json())
            .then((data) => {
                if (Array.isArray(data)) setStocks(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchStocks();
    }, []);

    const handleDelete = async (id: string, symbol: string) => {
        if (!confirm(`Are you sure you want to delete ${symbol}? This action cannot be undone.`)) return;

        try {
            const res = await fetch(`/api/admin/stocks?id=${id}`, {
                method: "DELETE",
            });

            if (!res.ok) throw new Error("Failed to delete stock");

            showToast(`${symbol} deleted successfully`, "success");
            setStocks(stocks.filter(s => s._id !== id));
        } catch (error) {
            showToast("Failed to delete stock", "error");
        }
    };

    const filteredStocks = stocks.filter(
        (s) =>
            s.symbol.toLowerCase().includes(search.toLowerCase()) ||
            s.name.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Stock Management</h1>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">Manage market listings and inventory</p>
                </div>
                <Link href="/admin/stocks/new" className="px-4 py-2 rounded-lg bg-[var(--text-primary)] text-[var(--bg-card)] font-bold hover:bg-[var(--text-primary)]/90 transition-colors flex items-center gap-2 text-xs shadow-md">
                    <Plus size={16} /> Add Stock
                </Link>
            </div>

            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm overflow-hidden p-4">
                <div className="flex items-center gap-2 mb-4 bg-[var(--bg-sidebar)] rounded-lg px-3 py-1.5 w-full md:w-96 border border-[var(--border-color)]">
                    <Search size={16} className="text-[var(--text-secondary)]" />
                    <input
                        type="text"
                        placeholder="Search stocks..."
                        className="bg-transparent outline-none text-[var(--text-primary)] text-[10px] w-full"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)] font-bold border-b border-[var(--border-color)] uppercase text-[9px] tracking-wider">
                            <tr>
                                <th className="px-4 py-3">Symbol</th>
                                <th className="px-4 py-3">Price</th>
                                <th className="px-4 py-3">Inventory</th>
                                <th className="px-4 py-3">Market Cap</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-primary)]">
                            {filteredStocks.map((stock) => {
                                const soldShares = stock.totalShares - stock.availableShares;
                                const ownership = (soldShares / stock.totalShares) * 100;

                                return (
                                    <tr key={stock._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="font-extrabold text-[var(--text-primary)]">{stock.symbol}</p>
                                                <p className="text-[9px] text-[var(--text-secondary)] font-bold">{stock.name}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-mono font-bold tabular-nums">{formatCurrency(stock.price)}</div>
                                            <div className={`text-[9px] font-bold flex items-center gap-1 ${stock.changePercent >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                                                {stock.changePercent >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                                                {stock.changePercent.toFixed(2)}%
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex justify-between text-[9px] text-[var(--text-secondary)] mb-0.5 font-bold uppercase tracking-wider">
                                                    <span>Available</span>
                                                    <span className="font-extrabold text-[var(--text-primary)] tabular-nums">{formatCompact(stock.availableShares)}</span>
                                                </div>
                                                <div className="w-24 h-1.5 rounded-full bg-[var(--bg-sidebar)] overflow-hidden">
                                                    <div className={`h-full rounded-full ${ownership > 90 ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${100 - ownership}%` }} />
                                                </div>
                                                <div className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider">Total: {formatCompact(stock.totalShares)}</div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-secondary)] font-bold tabular-nums">
                                            {formatCompact(stock.marketCap)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link
                                                    href={`/admin/stocks/${stock._id}/edit`}
                                                    className="p-1.5 rounded-md border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-indigo-500 transition-colors"
                                                    title="Edit Stock"
                                                >
                                                    <Edit2 size={12} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(stock._id, stock.symbol)}
                                                    className="p-1.5 rounded-md border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-500 transition-colors"
                                                    title="Delete Stock"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {filteredStocks.length === 0 && (
                    <div className="p-8 text-center text-gray-500">No stocks found.</div>
                )}
            </div>
        </div>
    );
}
