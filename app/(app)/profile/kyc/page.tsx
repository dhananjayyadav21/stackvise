"use client";

import { useState } from "react";
import { ShieldCheck, Lock, UploadCloud, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function KYCPage() {
    const [pan, setPan] = useState("");
    const [status, setStatus] = useState<"IDLE" | "LOADING" | "SUCCESS" | "ERROR">("IDLE");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("LOADING");

        try {
            const res = await fetch("/api/kyc", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ panNumber: pan })
            });

            const data = await res.json();

            if (data.success) {
                setStatus("SUCCESS");
                setMessage(data.message);
            } else {
                setStatus("ERROR");
                setMessage(data.error);
            }
        } catch (err) {
            setStatus("ERROR");
            setMessage("A network error occurred. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B132B] text-slate-900 dark:text-slate-100 p-4 sm:p-6 flex items-center justify-center font-sans">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg"
            >
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none"></div>
                    
                    <div className="text-center mb-8 relative z-10">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <ShieldCheck size={32} />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight mb-2">Identity Verification</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-xs">To comply with SEBI regulations, we need to verify your identity before enabling full trading features.</p>
                    </div>

                    {status === "SUCCESS" ? (
                        <div className="text-center p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl relative z-10">
                            <ShieldCheck size={48} className="text-emerald-500 mx-auto mb-4" />
                            <h3 className="text-base font-bold text-emerald-400 mb-2">Verification Complete</h3>
                            <p className="text-xs text-emerald-500/80">{message}</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Permanent Account Number (PAN)</label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={pan}
                                        onChange={(e) => setPan(e.target.value.toUpperCase())}
                                        placeholder="ABCDE1234F"
                                        maxLength={10}
                                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 uppercase tracking-widest font-mono"
                                        required
                                    />
                                    <Lock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600" />
                                </div>
                                <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                                    <ShieldCheck size={12}/> Your data is encrypted and securely stored.
                                </p>
                            </div>

                            {status === "ERROR" && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-2 items-start text-red-400 text-xs">
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                    <span>{message}</span>
                                </div>
                            )}

                            <button 
                                type="submit" 
                                disabled={status === "LOADING" || pan.length !== 10}
                                className="w-full bg-emerald-500 text-slate-900 font-bold py-3.5 rounded-xl hover:bg-emerald-400 transition-colors shadow-[0_0_20px_rgba(16,185,129,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {status === "LOADING" ? (
                                    <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>Verify Identity <ShieldCheck size={18} strokeWidth={2.5} /></>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
