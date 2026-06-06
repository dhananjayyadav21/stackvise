"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrency } from "@/components/CurrencyProvider";
import { useToast } from "@/components/ToastProvider";
import { ArrowLeft, Wallet, ShieldCheck, Zap, Lock, CreditCard, Smartphone, Banknote, Globe, RefreshCw, Loader2 } from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function DepositPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const { currency, setCurrency } = useCurrency();
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);

    const quickAmounts = currency === "INR" ? [500, 1000, 5000, 10000] : [50, 100, 500, 1000];

    const displayCurrency = (val: number, curr: string) => {
        return new Intl.NumberFormat("en-US", { style: "currency", currency: curr, minimumFractionDigits: 0 }).format(val);
    };

    const simulateDeposit = async () => {
        try {
            await new Promise(resolve => setTimeout(resolve, 800));
            showToast(`Processing via Secure Gateway [${currency}]...`, "info");
            await new Promise(resolve => setTimeout(resolve, 1500));

            let finalAmount = parseFloat(amount);
            let description = "Simulated Deposit";
            if (currency === "USD") {
                finalAmount = finalAmount * 84;
                description += " (Converted from USD)";
            }

            const res = await fetch("/api/wallet", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount: finalAmount, type: "DEPOSIT", provider: "razorpay_simulated", paymentId: `pay_${Math.random().toString(36).substring(7)}`, description })
            });

            if (!res.ok) throw new Error((await res.json()).error || "Deposit failed");
            showToast(`Successfully deposited ₹${finalAmount.toFixed(2)}!`, "success");
            router.push("/dashboard");
            router.refresh();
        } catch (error: any) {
            showToast(error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDeposit = async () => {
        if (!amount || parseFloat(amount) <= 0) { showToast("Please enter a valid amount", "error"); return; }
        setLoading(true);

        if (typeof window !== "undefined" && !window.Razorpay) {
            showToast("Razorpay SDK not loaded. Using Sandbox.", "info");
            return simulateDeposit();
        }

        try {
            const orderRes = await fetch("/api/razorpay/order", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount: parseFloat(amount), currency })
            });
            const orderData = await orderRes.json();
            if (!orderRes.ok) throw new Error(orderData.error || "Order creation failed");

            localStorage.setItem("pendingDepositAmount", amount);

            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "StakeWise",
                description: `Wallet Deposit (${currency})`,
                order_id: orderData.id,
                callback_url: `${window.location.origin}/deposit/status`,
                redirect: true,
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
            rzp.on('payment.failed', (response: any) => { showToast(response.error.description || "Payment failed", "error"); setLoading(false); });
            rzp.open();
        } catch (error: any) {
            console.error("Razorpay Error:", error);
            showToast("Falling back to Sandbox Mode.", "info");
            simulateDeposit();
        }
    };

    return (
        <div className="p-4 md:p-6 font-sans selection:bg-emerald-500/30 flex items-center justify-center">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8">
                
                {/* Information Column */}
                <div className="flex flex-col justify-center space-y-8 animate-fade-in-up">
                    <Link href="/dashboard" className="inline-flex items-center text-slate-500 dark:text-slate-400 hover:text-emerald-400 font-medium transition-colors mb-4 text-xs w-max">
                        <ArrowLeft size={16} className="mr-2" /> Back to Portfolio
                    </Link>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Top up your <br/><span className="text-emerald-500">Wallet.</span></h1>
                        <p className="text-slate-500 dark:text-slate-400 text-base">Instant zero-fee deposits to start investing immediately.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                            <div className="bg-emerald-500/10 text-emerald-500 p-3 rounded-xl"><Lock size={20}/></div>
                            <div>
                                <h4 className="font-bold">Bank-grade Security</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400">128-bit encryption by Razorpay.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                            <div className="bg-blue-500/10 text-blue-500 p-3 rounded-xl"><Zap size={20}/></div>
                            <div>
                                <h4 className="font-bold">Instant Settlement</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Funds are available to trade instantly.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Interactive Card */}
                <Card className="shadow-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 animate-fade-in-up">
                    <CardContent className="p-4 md:p-6 space-y-6">
                        <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 w-max">
                            <button onClick={() => { setCurrency("INR"); setAmount(""); }} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${currency === "INR" ? "bg-slate-800 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700 dark:text-slate-300"}`}>INR ₹</button>
                            <button onClick={() => { setCurrency("USD"); setAmount(""); }} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${currency === "USD" ? "bg-slate-800 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700 dark:text-slate-300"}`}>USD $</button>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Deposit Amount</label>
                            <div className="relative">
                                <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold ${currency === 'USD' ? 'text-blue-500' : 'text-emerald-500'}`}>
                                    {currency === "INR" ? "₹" : "$"}
                                </span>
                                <input
                                    type="number" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0"
                                    className="w-full pl-10 pr-4 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-2xl font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder:text-slate-700"
                                />
                            </div>
                            {currency === "USD" && amount && (
                                <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1 font-medium"><RefreshCw size={12} /> Approx. ₹{(parseFloat(amount) * 84).toFixed(2)}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                            {quickAmounts.map(amt => (
                                <button key={amt} onClick={() => setAmount(amt.toString())} 
                                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${amount === amt.toString() ? "bg-emerald-500 text-slate-900 border-emerald-500" : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-800"}`}>
                                    +{amt}
                                </button>
                            ))}
                        </div>

                        <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                            <Button className="w-full h-14 text-base font-bold" onClick={handleDeposit} disabled={loading || !amount || parseFloat(amount) <= 0}>
                                {loading ? <><Loader2 className="animate-spin mr-2" /> Securely Processing...</> : `Deposit ${amount ? displayCurrency(parseFloat(amount), currency) : "Funds"}`}
                            </Button>
                        </div>

                        <div className="flex justify-center items-center gap-4 text-[10px] font-medium text-slate-500">
                            <span className="flex items-center gap-1"><Smartphone size={14}/> UPI</span>
                            <span className="flex items-center gap-1"><CreditCard size={14}/> Card</span>
                            <span className="flex items-center gap-1"><Banknote size={14}/> Netbanking</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
