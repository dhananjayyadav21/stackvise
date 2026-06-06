"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrency } from "@/components/CurrencyProvider";
import { useToast } from "@/components/ToastProvider";
import { Wallet, ArrowDownToLine, ArrowUpFromLine, History, Search, ShieldCheck, Download, Loader2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Script from "next/script";

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function WalletClient({ balance, initialTransactions }: { balance: number, initialTransactions: any[] }) {
    const router = useRouter();
    const { showToast } = useToast();
    const { currency, formatPrice } = useCurrency();
    const [transactions] = useState(initialTransactions);
    
    // Modal States
    const [isDepositModalOpen, setDepositModalOpen] = useState(false);
    const [isWithdrawModalOpen, setWithdrawModalOpen] = useState(false);
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);

    const quickAmounts = currency === "INR" ? [500, 1000, 5000, 10000] : [50, 100, 500, 1000];

    const simulateTransaction = async (type: "DEPOSIT" | "WITHDRAW") => {
        try {
            await new Promise(resolve => setTimeout(resolve, 800));
            showToast(`Processing via Secure Gateway...`, "info");
            await new Promise(resolve => setTimeout(resolve, 1500));

            let finalAmount = parseFloat(amount);
            if (currency === "USD") finalAmount = finalAmount * 84;

            const res = await fetch("/api/wallet", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    amount: finalAmount, 
                    type, 
                    provider: "razorpay_simulated", 
                    paymentId: `txn_${Math.random().toString(36).substring(7)}`, 
                    description: `Simulated ${type}` 
                })
            });

            if (!res.ok) throw new Error((await res.json()).error || `${type} failed`);
            showToast(`Successfully ${type === 'DEPOSIT' ? 'deposited' : 'withdrawn'} ${formatPrice(finalAmount)}!`, "success");
            
            setDepositModalOpen(false);
            setWithdrawModalOpen(false);
            setAmount("");
            router.refresh();
        } catch (error: any) {
            showToast(error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDeposit = async () => {
        if (!amount || parseFloat(amount) <= 0) { showToast("Enter a valid amount", "error"); return; }
        setLoading(true);

        if (typeof window !== "undefined" && !window.Razorpay) {
            showToast("Razorpay SDK not loaded. Using Sandbox.", "info");
            return simulateTransaction("DEPOSIT");
        }

        try {
            const orderRes = await fetch("/api/razorpay/order", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount: parseFloat(amount), currency })
            });
            const orderData = await orderRes.json();
            if (!orderRes.ok) throw new Error(orderData.error);

            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "StakeWise",
                description: `Wallet Deposit`,
                order_id: orderData.id,
                handler: async function (response: any) {
                    showToast("Payment Successful. Verifying...", "info");
                    simulateTransaction("DEPOSIT"); // In a real app, verify signature on backend
                },
                theme: { color: "#10b981" },
                config: {
                    display: {
                        blocks: {
                            upi: {
                                name: "Pay via UPI",
                                instruments: [
                                    { method: "upi" },
                                    { method: "upi", flow: "qr" },
                                    { method: "upi", flow: "intent" }
                                ]
                            },
                            other: {
                                name: "Other Payment Modes",
                                instruments: [
                                    { method: "card" },
                                    { method: "netbanking" },
                                    { method: "wallet" }
                                ]
                            }
                        },
                        sequence: ["block.upi", "block.other"],
                        preferences: { show_default_blocks: false }
                    }
                },
                modal: { ondismiss: () => setLoading(false) }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', () => { showToast("Payment failed", "error"); setLoading(false); });
            rzp.open();
        } catch (error: any) {
            showToast("Falling back to Sandbox.", "info");
            simulateTransaction("DEPOSIT");
        }
    };

    const handleWithdraw = async () => {
        if (!amount || parseFloat(amount) <= 0) { showToast("Enter a valid amount", "error"); return; }
        if (parseFloat(amount) > balance) { showToast("Insufficient balance", "error"); return; }
        setLoading(true);
        simulateTransaction("WITHDRAW");
    };

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            <div className="w-full mx-auto space-y-5">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end pb-4 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">Wallet</h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Manage your funds and transaction history securely.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    
                    {/* Left Col: Balance & Actions */}
                    <div className="xl:col-span-1 space-y-5">
                        <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm rounded-xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Wallet size={100} />
                            </div>
                            <CardContent className="p-4 relative z-10">
                                <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Available Balance</p>
                                <h2 className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums tracking-tight mb-6">
                                    {formatPrice(balance)}
                                </h2>
                                <div className="grid grid-cols-2 gap-3">
                                    <Button onClick={() => setDepositModalOpen(true)} className="h-10 text-[10px] bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 text-[var(--bg-card)] font-bold shadow-lg w-full flex items-center justify-center gap-1.5 rounded-xl">
                                        <ArrowDownToLine size={14} /> Add Money
                                    </Button>
                                    <Button onClick={() => setWithdrawModalOpen(true)} variant="outline" className="h-10 text-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-primary)] text-[var(--text-primary)] font-bold w-full flex items-center justify-center gap-1.5 rounded-xl">
                                        <ArrowUpFromLine size={14} /> Withdraw
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-emerald-500/5 border border-emerald-500/20 shadow-sm rounded-xl">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <ShieldCheck className="text-emerald-500" size={18} />
                                    <h3 className="font-bold text-xs text-emerald-600 dark:text-emerald-400">Bank-Grade Security</h3>
                                </div>
                                <p className="text-[10px] text-[var(--text-secondary)] font-medium leading-relaxed">
                                    Your funds are protected with 256-bit encryption. Settlements are processed instantly via Razorpay Secure.
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Col: Ledger */}
                    <div className="xl:col-span-2 space-y-5">
                        <Card className="bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm rounded-xl overflow-hidden h-full">
                            <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-sidebar)]/30">
                                <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2 text-sm">
                                    <History size={16} className="text-indigo-500" /> Transaction Ledger
                                </h3>
                                <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold rounded-lg border-[var(--border-color)] px-3">
                                    <Download size={14} className="mr-1.5" /> Export
                                </Button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left">
                                    <thead className="text-[10px] text-[var(--text-secondary)] uppercase bg-[var(--bg-sidebar)] border-b border-[var(--border-color)] tracking-wider">
                                        <tr>
                                            <th className="px-4 py-3 font-bold">Transaction</th>
                                            <th className="px-4 py-3 font-bold">Ref ID</th>
                                            <th className="px-4 py-3 font-bold">Date</th>
                                            <th className="px-4 py-3 font-bold text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-color)] font-medium text-[var(--text-primary)] text-xs">
                                        {transactions.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-4 py-10 text-center text-[var(--text-secondary)]">No transactions found.</td>
                                            </tr>
                                        ) : (
                                            transactions.map((t: any) => (
                                                <tr key={t._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                                                                t.type === 'DEPOSIT' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                                                                t.type === 'WITHDRAW' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                                                                t.type === 'BUY' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500' :
                                                                'bg-amber-500/10 border-amber-500/20 text-amber-500'
                                                            }`}>
                                                                {t.type === 'DEPOSIT' ? <ArrowDownToLine size={14}/> : t.type === 'WITHDRAW' ? <ArrowUpFromLine size={14}/> : <Wallet size={14}/>}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold block text-[var(--text-primary)] text-[10px]">{t.type}</span>
                                                                <span className="text-[10px] text-[var(--text-secondary)] block">{t.description || "Wallet Transfer"}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-[10px] text-[var(--text-secondary)]">{t.paymentId || t._id.slice(-8)}</td>
                                                    <td className="px-4 py-3 text-[10px] text-[var(--text-secondary)]">
                                                        {new Date(t.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                    </td>
                                                    <td className={`px-4 py-3 text-right font-extrabold tabular-nums ${t.type === 'DEPOSIT' || t.type === 'SELL' ? 'text-emerald-500' : 'text-red-500'}`}>
                                                        {t.type === 'DEPOSIT' || t.type === 'SELL' ? '+' : '-'}{formatPrice(t.amount)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Modals */}
                {(isDepositModalOpen || isWithdrawModalOpen) && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
                        <div className="w-full max-w-sm bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden">
                            <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/50 flex justify-between items-center">
                                <h2 className="font-extrabold text-[var(--text-primary)] text-sm flex items-center gap-2">
                                    {isDepositModalOpen ? <ArrowDownToLine size={16} className="text-emerald-500"/> : <ArrowUpFromLine size={16} className="text-red-500"/>}
                                    {isDepositModalOpen ? "Deposit Funds" : "Withdraw Funds"}
                                </h2>
                                <button onClick={() => { setDepositModalOpen(false); setWithdrawModalOpen(false); }} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><XCircle size={18}/></button>
                            </div>
                            <div className="p-4 space-y-4">
                                {isWithdrawModalOpen && (
                                    <div className="flex justify-between text-[10px] bg-[var(--bg-primary)] p-3 rounded-lg border border-[var(--border-color)]">
                                        <span className="text-[var(--text-secondary)] font-bold">Available:</span>
                                        <span className="font-extrabold text-[var(--text-primary)] tabular-nums">{formatPrice(balance)}</span>
                                    </div>
                                )}
                                <div>
                                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 block">Amount</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-bold text-sm">{currency === 'INR' ? '₹' : '$'}</span>
                                        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-extrabold text-base outline-none focus:border-emerald-500 tabular-nums" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {quickAmounts.map(amt => (
                                        <button key={amt} onClick={() => setAmount(amt.toString())} className="py-2 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-primary)] border border-[var(--border-color)] text-[10px] font-bold text-[var(--text-primary)] transition-colors">
                                            +{amt}
                                        </button>
                                    ))}
                                </div>
                                <Button disabled={loading} onClick={isDepositModalOpen ? handleDeposit : handleWithdraw} className={`w-full h-10 text-[10px] font-bold rounded-xl text-white ${isDepositModalOpen ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20' : 'bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 shadow-black/20'} shadow-lg mt-2`}>
                                    {loading ? <Loader2 className="animate-spin" /> : isDepositModalOpen ? "Proceed to Payment" : "Confirm Withdrawal"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
