"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password, confirmPassword }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Reset failed");
                if (data.errors?.password) setError(data.errors.password[0]);
            } else {
                setSuccess(true);
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-emerald-500/30 shadow-2xl animate-fade-in-up">
                <CardContent className="pt-10 pb-8 px-8 text-center space-y-6">
                    <CheckCircle2 size={64} className="text-emerald-500 mx-auto" />
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Password Reset!</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Your password has been securely changed. You can now log in.</p>
                    </div>
                    <Link href="/login" className="block w-full">
                        <Button className="w-full h-12 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold text-sm shadow-lg shadow-emerald-500/20">
                            Sign In <ArrowRight size={16} className="ml-2" />
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in-up relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-indigo-500" />
            
            <CardHeader className="pt-8 pb-4 text-center space-y-2">
                <div className="mx-auto w-12 h-12 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center mb-2 shadow-inner">
                    <Lock className="text-indigo-400" size={24} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Set New Password</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Choose a strong, secure password for your account.</p>
            </CardHeader>

            <CardContent className="px-8 pb-8">
                {error && (
                    <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">New Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type={showPassword ? "text" : "password"} 
                                placeholder="••••••••" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                required 
                                className="w-full pl-11 pr-12 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm font-medium" 
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:text-slate-300">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {password && (
                        <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                            {[
                                { label: "8+ chars", ok: password.length >= 8 },
                                { label: "Uppercase", ok: /[A-Z]/.test(password) },
                                { label: "Lowercase", ok: /[a-z]/.test(password) },
                                { label: "Number", ok: /[0-9]/.test(password) },
                                { label: "Special", ok: /[^A-Za-z0-9]/.test(password) },
                            ].map((r) => (
                                <span key={r.label} className={`flex items-center gap-1 font-semibold ${r.ok ? "text-emerald-500" : "text-slate-600"}`}>
                                    {r.ok ? <CheckCircle2 size={12}/> : "○"} {r.label}
                                </span>
                            ))}
                        </div>
                    )}

                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Confirm Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="password" 
                                placeholder="••••••••" 
                                value={confirmPassword} 
                                onChange={(e) => setConfirmPassword(e.target.value)} 
                                required 
                                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm font-medium" 
                            />
                        </div>
                    </div>

                    <Button type="submit" disabled={loading || password.length < 8} className="w-full h-12 mt-2 text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-slate-900 dark:text-white shadow-lg shadow-indigo-500/20">
                        {loading ? <Loader2 className="animate-spin" size={18} /> : "Reset Password"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B132B] p-4 font-sans selection:bg-emerald-500/30">
            <Suspense fallback={<div className="text-slate-500 dark:text-slate-400 flex items-center"><Loader2 className="animate-spin mr-2"/> Loading...</div>}>
                <ResetPasswordContent />
            </Suspense>
        </div>
    );
}
