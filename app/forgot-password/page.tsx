"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Failed to send reset link");
            } else {
                setSent(true);
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B132B] p-4 font-sans selection:bg-emerald-500/30">
            <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in-up relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-indigo-500" />
                
                <CardHeader className="pt-8 pb-4 text-center space-y-2">
                    <div className="mx-auto w-12 h-12 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center mb-2 shadow-inner">
                        <Mail className="text-indigo-400" size={24} />
                    </div>
                    {sent ? (
                        <>
                            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Check Your Email</h1>
                            <p className="text-slate-500 dark:text-slate-400 text-sm px-4">If an account with <span className="text-emerald-400 font-bold">{email}</span> exists, we've sent a password reset link.</p>
                        </>
                    ) : (
                        <>
                            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Forgot Password?</h1>
                            <p className="text-slate-500 dark:text-slate-400 text-sm">Enter your email and we'll send you a reset link.</p>
                        </>
                    )}
                </CardHeader>

                <CardContent className="px-8 pb-8">
                    {sent ? (
                        <div className="flex flex-col items-center mt-4">
                            <CheckCircle2 size={64} className="text-emerald-500 mb-8" />
                            <Link href="/login" className="w-full">
                                <Button variant="secondary" className="w-full h-12 text-sm font-bold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white border-slate-200 dark:border-slate-800">
                                    <ArrowLeft size={16} className="mr-2" /> Back to Login
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                            {error && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold text-center">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Email Address</label>
                                <div className="relative">
                                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input 
                                        type="email" 
                                        placeholder="name@example.com" 
                                        value={email} 
                                        onChange={(e) => setEmail(e.target.value)} 
                                        required 
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm font-medium" 
                                    />
                                </div>
                            </div>

                            <Button type="submit" disabled={loading} className="w-full h-12 text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-slate-900 dark:text-white shadow-lg shadow-indigo-500/20">
                                {loading ? <Loader2 className="animate-spin" size={18} /> : "Send Reset Link"}
                            </Button>

                            <div className="text-center pt-2">
                                <Link href="/login" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-400 transition-colors">
                                    <ArrowLeft size={14} className="mr-1.5" /> Back to Login
                                </Link>
                            </div>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
