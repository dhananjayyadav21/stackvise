"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { Mail, Lock, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setToast("Copied to clipboard!");
        setTimeout(() => setToast(""), 2000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, remember }),
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
            } else {
                window.location.href = "/dashboard";
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B132B] p-4 font-sans selection:bg-emerald-500/30">
            <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in-up relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-indigo-500 to-emerald-500" />
                
                <CardHeader className="pt-8 pb-4 text-center space-y-2 relative">
                    {/* Demo Credentials Box */}
                    <div className="absolute right-4 top-4 flex flex-col items-end gap-1">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Demo Access</div>
                        <div 
                            className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700"
                            onClick={() => handleCopy("demo@stakewise.com")}
                        >
                            demo@stakewise.com
                        </div>
                        <div 
                            className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700"
                            onClick={() => handleCopy("Demo@1234")}
                        >
                            Demo@1234
                        </div>
                    </div>
                    <div className="h-12 flex justify-center mb-4">
                        <Logo className="h-full" showTagline />
                    </div>
                    <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Welcome Back</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Sign in to your StakeWise account</p>
                </CardHeader>

                <CardContent className="px-8 pb-8">
                    {error && (
                        <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <div className="relative">
                                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input 
                                    type="email" 
                                    placeholder="Email address" 
                                    value={email} 
                                    onChange={(e) => { setEmail(e.target.value); setError(""); }} 
                                    required 
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm font-medium placeholder:text-slate-500" 
                                />
                            </div>
                        </div>

                        <div>
                            <div className="relative">
                                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    placeholder="Password" 
                                    value={password} 
                                    onChange={(e) => { setPassword(e.target.value); setError(""); }} 
                                    required 
                                    className="w-full pl-11 pr-12 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm font-medium placeholder:text-slate-500" 
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:text-slate-300">
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-sm font-medium">
                            <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-700 dark:text-slate-300">
                                <input 
                                    type="checkbox" 
                                    checked={remember} 
                                    onChange={(e) => setRemember(e.target.checked)} 
                                    className="rounded border-slate-700 bg-slate-50 dark:bg-slate-950 text-indigo-500 focus:ring-indigo-500"
                                />
                                Remember me
                            </label>
                            <Link href="/forgot-password" className="text-indigo-400 hover:text-indigo-300 transition-colors">
                                Forgot password?
                            </Link>
                        </div>

                        <Button type="submit" disabled={loading} className="w-full h-12 mt-2 font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-slate-900 dark:text-white shadow-lg shadow-indigo-500/20">
                            {loading ? <Loader2 className="animate-spin" size={18} /> : <>Sign In <ArrowRight size={18} className="ml-2" /></>}
                        </Button>
                    </form>

                    <div className="text-center mt-6 text-sm text-slate-500 dark:text-slate-400 font-medium">
                        Don't have an account?{" "}
                        <Link href="/signup" className="text-emerald-400 hover:text-emerald-300 transition-colors">
                            Sign up
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        {/* Simple Toast */}
        {toast && (
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold px-4 py-2 rounded-full shadow-xl animate-fade-in-up z-50">
                {toast}
            </div>
        )}
        </>
    );
}
