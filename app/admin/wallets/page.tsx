import { connectDB } from "@/lib/db";
import Wallet from "@/lib/models/Wallet";
import WalletTransaction from "@/lib/models/WalletTransaction";
import User from "@/lib/models/User";
import { formatCurrency } from "@/lib/utils";
import { Wallet as WalletIcon, ArrowDownToLine, ArrowUpFromLine, AlertTriangle, Filter } from "lucide-react";


async function getWalletData() {
    await connectDB();
    
    const wallets = await Wallet.find().lean();
    const totalLiquidity = wallets.reduce((sum: number, w: any) => sum + w.balance, 0);

    // Get 50 most recent transactions, populate user
    const transactions = await WalletTransaction.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .populate({ path: "userId", select: "fullName email", model: User })
        .lean();

    return {
        totalLiquidity,
        totalWallets: wallets.length,
        transactions: transactions.map((t: any) => ({
            ...t,
            _id: t._id.toString(),
            userId: t.userId ? { ...t.userId, _id: t.userId._id.toString() } : null,
            createdAt: t.createdAt.toISOString()
        }))
    };
}

export default async function WalletMonitoringPage() {
    const data = await getWalletData();

    return (
        <div className="space-y-6 animate-fade-in max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Wallet & Ledger Monitoring</h1>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">Real-time overview of platform liquidity and transaction flow.</p>
                </div>
                <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg font-bold text-sm hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20">
                    Reconcile Ledger
                </button>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-xl shadow-indigo-500/20 text-white relative overflow-hidden">
                    <WalletIcon size={120} className="absolute -right-4 -bottom-8 opacity-10" />
                    <div className="relative z-10">
                        <p className="text-indigo-100 font-bold uppercase tracking-wider text-sm mb-2">Total Platform AUM</p>
                        <h2 className="text-5xl font-extrabold">{formatCurrency(data.totalLiquidity)}</h2>
                        <p className="text-indigo-200 mt-4 text-sm">Spread across {data.totalWallets} active user wallets</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] p-6 flex flex-col justify-center">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl w-fit mb-4">
                            <ArrowDownToLine size={20} />
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] font-bold uppercase tracking-wider mb-1">Total Deposits (24h)</p>
                        <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">--</h3>
                    </div>
                    <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] p-6 flex flex-col justify-center">
                        <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl w-fit mb-4">
                            <ArrowUpFromLine size={20} />
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] font-bold uppercase tracking-wider mb-1">Total Withdrawals (24h)</p>
                        <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">--</h3>
                    </div>
                </div>
            </div>

            {/* Ledger */}
            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-primary)]/30">
                    <h2 className="text-lg font-bold flex items-center gap-2"><WalletIcon size={18} className="text-indigo-500"/> Real-time Transaction Ledger</h2>
                    <button className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-sidebar)] border border-[var(--border-color)] rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition-colors">
                        <Filter size={16} />
                        Filter
                    </button>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)] font-bold border-b border-[var(--border-color)] uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="px-4 py-3">Transaction ID</th>
                                <th className="px-4 py-3">User</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3 text-right">Amount</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-primary)] font-medium">
                            {data.transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                                        No transactions recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                data.transactions.map((t: any) => (
                                    <tr key={t._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                        <td className="px-4 py-3 font-mono text-[10px] text-[var(--text-secondary)]">{t._id}</td>
                                        <td className="px-4 py-3">
                                            {t.userId ? (
                                                <>
                                                    <div className="font-bold text-[var(--text-primary)]">{t.userId.fullName}</div>
                                                    <div className="text-[10px] text-[var(--text-secondary)]">{t.userId.email}</div>
                                                </>
                                            ) : (
                                                <span className="text-red-500 font-bold">Deleted User</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5">
                                                {t.type === "DEPOSIT" ? <ArrowDownToLine size={12} className="text-emerald-500"/> : <ArrowUpFromLine size={12} className="text-amber-500"/>}
                                                <span className="font-bold">{t.type}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right font-extrabold text-base">
                                            <span className={t.type === "DEPOSIT" ? "text-emerald-500" : "text-[var(--text-primary)]"}>
                                                {t.type === "DEPOSIT" ? "+" : "-"}{formatCurrency(t.amount)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                                                t.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' :
                                                t.status === 'FAILED' ? 'bg-red-500/10 text-red-500' :
                                                'bg-amber-500/10 text-amber-500'
                                            }`}>
                                                {t.status}
                                            </span>
                                            {t.amount > 50000 && t.type === "WITHDRAWAL" && (
                                                <span className="ml-1.5 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 inline-flex items-center gap-1">
                                                    <AlertTriangle size={10}/> Large
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-secondary)]">
                                            {new Date(t.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
