"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/utils";
import { useCurrency } from "@/components/CurrencyProvider";
import { useToast } from "@/components/ToastProvider";
import { Plus, Settings2, PauseCircle, PlayCircle, XCircle, Calendar, RefreshCw, AlertTriangle, ArrowRight, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";


export default function SIPClient({ initialSips, availableStocks }: { initialSips: any[], availableStocks: any[] }) {
    const [sips, setSips] = useState(initialSips);
    const [showModal, setShowModal] = useState(false);
    const { currency, formatPrice: fp } = useCurrency();
    const { showToast } = useToast();

    // Form state
    const [selectedStock, setSelectedStock] = useState("");
    const [amount, setAmount] = useState("");
    const [frequency, setFrequency] = useState<"MONTHLY" | "WEEKLY">("MONTHLY");
    const [day, setDay] = useState("1");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

    const handleToggleSipStatus = async (sipId: string, currentStatus: string) => {
        try {
            const nextStatus = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";
            const res = await fetch("/api/sip", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sipId, status: nextStatus })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setSips(sips.map(s => s._id === sipId ? { ...s, status: nextStatus } : s));
            showToast(`SIP status updated to ${nextStatus}`, "success");
            setActiveMenuId(null);
        } catch (err: any) {
            showToast(err.message, "error");
        }
    };

    const handleDeleteSip = async (sipId: string) => {
        if (!confirm("Are you sure you want to cancel this SIP?")) return;
        try {
            const res = await fetch(`/api/sip?sipId=${sipId}`, {
                method: "DELETE"
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setSips(sips.filter(s => s._id !== sipId));
            showToast("SIP cancelled successfully", "success");
            setActiveMenuId(null);
        } catch (err: any) {
            showToast(err.message, "error");
        }
    };

    const activeSips = sips.filter(s => s.status === "ACTIVE").length;
    const totalMonthlyInvestment = sips.filter(s => s.status === "ACTIVE").reduce((sum, s) => sum + (s.frequency === "WEEKLY" ? s.amount * 4 : s.amount), 0);

    const handleCreateSIP = async () => {
        if (!selectedStock || !amount || parseFloat(amount) < 1) {
            showToast("Please fill all fields correctly", "error");
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                stockId: selectedStock,
                amount: parseFloat(amount),
                frequency,
                day: parseInt(day)
            };

            const res = await fetch("/api/sip", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            // Optimistic update
            const newSip = {
                _id: data.sipId || Math.random().toString(),
                amount: parseFloat(amount),
                frequency,
                status: "ACTIVE",
                nextRunDate: new Date().toISOString(), // Mock for now
                stockId: availableStocks.find(s => s._id === selectedStock)
            };
            setSips([newSip, ...sips]);
            setShowModal(false);
            showToast("SIP successfully created", "success");
        } catch (error: any) {
            showToast(error.message, "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 sm:p-4 lg:p-6 font-sans">
            <div className="w-full mx-auto space-y-8">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">Auto-Invest (SIP)</h1>
                        <p className="text-[var(--text-secondary)] text-xs mt-1">Automate your wealth creation with systematic investments.</p>
                    </div>
                    <Button onClick={() => setShowModal(true)} className="rounded-xl h-[46px] px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/20">
                        <Plus size={18} className="mr-2" /> Create New SIP
                    </Button>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg"><RefreshCw size={16} /></div>
                                <h3 className="font-bold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">Total Monthly SIP</h3>
                            </div>
                            <p className="text-xl font-extrabold text-[var(--text-primary)] tabular-nums">{fp(totalMonthlyInvestment)}</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg"><PlayCircle size={16} /></div>
                                <h3 className="font-bold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">Active SIPs</h3>
                            </div>
                            <p className="text-xl font-extrabold text-[var(--text-primary)] tabular-nums">{activeSips}</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 border border-emerald-400 shadow-xl shadow-emerald-500/20 text-white">
                        <CardContent className="p-4 flex flex-col justify-center h-full">
                            <h3 className="font-bold text-emerald-100 uppercase tracking-wider text-[10px] mb-2">Wealth Building Tip</h3>
                            <p className="font-medium text-xs leading-relaxed">Increasing your SIP amount by just 10% annually can double your retirement corpus.</p>
                        </CardContent>
                    </Card>
                </div>

                {/* SIP List */}
                <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-[var(--border-color)]">
                        <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                            <Calendar size={16} className="text-indigo-500" /> My SIPs
                        </h2>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-[10px] text-left">
                            <thead className="text-[10px] text-[var(--text-secondary)] uppercase bg-[var(--bg-sidebar)] border-b border-[var(--border-color)] tracking-wider">
                                <tr>
                                    <th className="px-5 py-3 font-bold">Asset</th>
                                    <th className="px-5 py-3 font-bold">Amount</th>
                                    <th className="px-5 py-3 font-bold">Frequency</th>
                                    <th className="px-5 py-3 font-bold">Next Date</th>
                                    <th className="px-5 py-3 font-bold">Status</th>
                                    <th className="px-5 py-3 font-bold text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)] font-medium text-[var(--text-primary)]">
                                {sips.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-secondary)]">
                                            No SIPs active. Start automating your investments.
                                        </td>
                                    </tr>
                                ) : (
                                    sips.map((sip) => (
                                        <tr key={sip._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center font-bold text-[10px] border border-[var(--border-color)]">
                                                        {sip.stockId?.logo || "📉"}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold block text-[var(--text-primary)]">{sip.stockId?.symbol || "Unknown"}</span>
                                                        <span className="text-[10px] text-[var(--text-secondary)] truncate w-[100px] block">{sip.stockId?.name}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3 font-extrabold tabular-nums">{fp(sip.amount)}</td>
                                            <td className="px-5 py-3">
                                                <span className="px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                                                    {sip.frequency}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-[var(--text-secondary)]">
                                                {new Date(sip.nextRunDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                                                    sip.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500' :
                                                    sip.status === 'PAUSED' ? 'bg-amber-500/10 text-amber-500' :
                                                    'bg-red-500/10 text-red-500'
                                                }`}>
                                                    {sip.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-right relative">
                                                <button 
                                                    onClick={() => setActiveMenuId(activeMenuId === sip._id ? null : sip._id)}
                                                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-sidebar)] rounded-md border border-[var(--border-color)] transition-colors"
                                                >
                                                    <Settings2 size={14} />
                                                </button>
                                                {activeMenuId === sip._id && (
                                                    <div className="absolute right-5 mt-1 w-32 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg shadow-lg z-20 overflow-hidden text-left">
                                                        <button 
                                                            onClick={() => handleToggleSipStatus(sip._id, sip.status)}
                                                            className="w-full px-3 py-2 text-left hover:bg-[var(--bg-primary)] transition-colors flex items-center gap-1.5 text-[var(--text-primary)] font-bold text-[10px]"
                                                        >
                                                            {sip.status === 'ACTIVE' ? <PauseCircle size={12} className="text-amber-500"/> : <PlayCircle size={12} className="text-emerald-500"/>}
                                                            {sip.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteSip(sip._id)}
                                                            className="w-full px-3 py-2 text-left hover:bg-[var(--bg-primary)] text-red-500 transition-colors flex items-center gap-1.5 border-t border-[var(--border-color)] font-bold text-[10px]"
                                                        >
                                                            <XCircle size={12} /> Cancel SIP
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Create Modal */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <div className="w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl animate-fade-in-up overflow-hidden">
                            <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/50 flex justify-between items-center">
                                <h2 className="font-extrabold text-[var(--text-primary)] text-base">Setup New SIP</h2>
                                <button onClick={() => setShowModal(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><XCircle size={20}/></button>
                            </div>
                            <div className="p-4 space-y-6">
                                <div>
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">Select Asset</label>
                                    <select value={selectedStock} onChange={(e) => setSelectedStock(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500">
                                        <option value="" disabled>Choose a stock...</option>
                                        {availableStocks.map(s => <option key={s._id} value={s._id}>{s.symbol} - {s.name}</option>)}
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">Investment Amount</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-bold text-base">{currency === 'INR' ? '₹' : '$'}</span>
                                        <input type="number" placeholder="500" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full pl-9 pr-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-extrabold outline-none focus:border-emerald-500 tabular-nums" />
                                    </div>
                                    <p className="text-[10px] text-[var(--text-secondary)] mt-2 font-bold flex items-center gap-1"><AlertTriangle size={10} className="text-amber-500"/> Ensure adequate wallet balance on SIP date.</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">Frequency</label>
                                        <select value={frequency} onChange={(e: any) => setFrequency(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500">
                                            <option value="MONTHLY">Monthly</option>
                                            <option value="WEEKLY">Weekly</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">Day of {frequency === 'MONTHLY' ? 'Month' : 'Week'}</label>
                                        <select value={day} onChange={(e) => setDay(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500">
                                            {frequency === 'MONTHLY' 
                                                ? Array.from({length: 28}, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)
                                                : [1,2,3,4,5,6,7].map(d => <option key={d} value={d}>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][d-1]}</option>)
                                            }
                                        </select>
                                    </div>
                                </div>

                                <Button disabled={isSubmitting} onClick={handleCreateSIP} className="w-full py-6 text-base font-bold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20">
                                    {isSubmitting ? <Loader2 className="animate-spin" /> : "Authorize SIP"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
