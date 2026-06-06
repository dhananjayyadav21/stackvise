"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { Mail, Lock, User, ArrowRight, ArrowLeft, Eye, EyeOff, Phone, Calendar, MapPin, CreditCard, Building, FileText, CheckCircle2, Shield, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STEPS = ["Personal", "Identity", "Banking", "Security"];

export default function SignupPage() {
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        fullName: "", email: "", phone: "", dob: "",
        address: "", pan: "",
        bankAccount: "", ifscCode: "",
        password: "", confirmPassword: "",
    });

    const set = (key: string, val: string) => {
        setForm({ ...form, [key]: val });
        setFieldErrors({ ...fieldErrors, [key]: [] });
        setError("");
    };

    const getFieldError = (key: string) => fieldErrors[key]?.[0] || "";

    const validateStep = (): boolean => {
        const errs: Record<string, string[]> = {};
        if (step === 0) {
            if (!form.fullName.trim()) errs.fullName = ["Name is required"];
            if (!form.email.trim()) errs.email = ["Email is required"];
            if (!form.phone.trim()) errs.phone = ["Phone is required"];
            if (!form.dob) errs.dob = ["Date of birth is required"];
        } else if (step === 1) {
            if (!form.address.trim()) errs.address = ["Address is required"];
            if (!form.pan.trim()) errs.pan = ["PAN is required"];
        } else if (step === 2) {
            if (!form.bankAccount.trim()) errs.bankAccount = ["Bank account is required"];
            if (!form.ifscCode.trim()) errs.ifscCode = ["IFSC code is required"];
        } else if (step === 3) {
            const hasUpper = /[A-Z]/.test(form.password);
            const hasLower = /[a-z]/.test(form.password);
            const hasNum = /[0-9]/.test(form.password);
            const hasSpec = /[^A-Za-z0-9]/.test(form.password);
            const isLong = form.password.length >= 8;

            if (!isLong || !hasUpper || !hasLower || !hasNum || !hasSpec) {
                errs.password = ["Password does not meet complexity requirements."];
            }
            if (form.password !== form.confirmPassword) {
                errs.confirmPassword = ["Passwords do not match."];
            }
        }
        setFieldErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const nextStep = () => { if (validateStep()) setStep(step + 1); };

    const handleSubmit = async () => {
        setLoading(true); setError("");
        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) {
                if (data.errors) {
                    setFieldErrors(data.errors);
                }
                setError(data.error || "Signup failed");
            } else { setSuccess(true); }
        } catch { setError("Network error. Please try again."); } finally { setLoading(false); }
    };

    const inputClass = (hasError: boolean) => `w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white outline-none focus:ring-1 transition-all text-sm font-medium placeholder:text-slate-500 ${hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500'}`;

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B132B] p-4 font-sans selection:bg-emerald-500/30">
                <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-emerald-500/30 shadow-2xl animate-fade-in-up">
                    <CardContent className="pt-10 pb-8 px-8 text-center space-y-6">
                        <CheckCircle2 size={64} className="text-emerald-500 mx-auto" />
                        <div>
                            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Account Created!</h1>
                            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">We've sent a verification link to <strong className="text-emerald-400">{form.email}</strong>. Please check your inbox and verify your email to log in.</p>
                        </div>
                        <Link href="/login" className="block w-full">
                            <Button className="w-full h-12 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold text-sm shadow-lg shadow-emerald-500/20">
                                Go to Login <ArrowRight size={16} className="ml-2" />
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B132B] p-4 font-sans selection:bg-emerald-500/30">
            <Card className="w-full max-w-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in-up relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-indigo-500 to-emerald-500" />
                
                <CardContent className="pt-8 px-8 pb-8">
                    <div className="text-center mb-8 relative">
                        <div className="h-10 flex justify-center mb-6"><Logo className="h-full" showTagline /></div>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="absolute right-0 top-0 text-[10px] h-6 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-emerald-400"
                            onClick={() => {
                                setForm({
                                    fullName: "Demo User", email: `demo${Math.floor(Math.random() * 1000)}@stakewise.com`, phone: `98765${Math.floor(Math.random() * 90000)}`, dob: "1990-01-01",
                                    address: "123 Wall Street", pan: "ABCDE1234F",
                                    bankAccount: "1234567890", ifscCode: "SBIN0001234",
                                    password: "Password@123", confirmPassword: "Password@123",
                                });
                                setError(""); setFieldErrors({});
                            }}
                        >
                            Auto-Fill Demo
                        </Button>
                        
                        <div className="flex items-center gap-2 mt-4">
                            {STEPS.map((label, i) => (
                                <div key={label} className="flex-1 flex flex-col items-center gap-2">
                                    <div className={`w-full h-1 rounded-full transition-colors ${i <= step ? "bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" : "bg-slate-800"}`} />
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${i <= step ? "text-indigo-400" : "text-slate-600"}`}>{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {error && <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold text-center">{error}</div>}

                    <div className="space-y-4">
                        {step === 0 && (
                            <>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Personal Information</h2>
                                <div className="relative">
                                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input placeholder="Full Name" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className={inputClass(!!getFieldError("fullName"))} />
                                    {getFieldError("fullName") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("fullName")}</p>}
                                </div>
                                <div className="relative">
                                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputClass(!!getFieldError("email"))} />
                                    {getFieldError("email") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("email")}</p>}
                                </div>
                                <div className="relative">
                                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input type="tel" placeholder="Phone Number" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputClass(!!getFieldError("phone"))} />
                                    {getFieldError("phone") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("phone")}</p>}
                                </div>
                                <div className="relative">
                                    <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input type="date" placeholder="Date of Birth" value={form.dob} onChange={(e) => set("dob", e.target.value)} className={inputClass(!!getFieldError("dob"))} />
                                    {getFieldError("dob") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("dob")}</p>}
                                </div>
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Address & Identity</h2>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-4 top-4 text-slate-500" />
                                    <textarea placeholder="Full Address" rows={3} value={form.address} onChange={(e) => set("address", e.target.value)} className={`${inputClass(!!getFieldError("address"))} pt-4 resize-y`} />
                                    {getFieldError("address") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("address")}</p>}
                                </div>
                                <div className="relative">
                                    <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input placeholder="PAN Number (e.g. ABCDE1234F)" maxLength={10} value={form.pan} onChange={(e) => set("pan", e.target.value.toUpperCase())} className={inputClass(!!getFieldError("pan"))} />
                                    {getFieldError("pan") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("pan")}</p>}
                                </div>
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Banking Details</h2>
                                <div className="relative">
                                    <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input placeholder="Bank Account Number" value={form.bankAccount} onChange={(e) => set("bankAccount", e.target.value.replace(/\D/g, ""))} className={inputClass(!!getFieldError("bankAccount"))} />
                                    {getFieldError("bankAccount") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("bankAccount")}</p>}
                                </div>
                                <div className="relative">
                                    <Building size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input placeholder="IFSC Code (e.g. SBIN0001234)" maxLength={11} value={form.ifscCode} onChange={(e) => set("ifscCode", e.target.value.toUpperCase())} className={inputClass(!!getFieldError("ifscCode"))} />
                                    {getFieldError("ifscCode") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("ifscCode")}</p>}
                                </div>
                            </>
                        )}

                        {step === 3 && (
                            <>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2"><Shield size={20} className="text-indigo-400" /> Set Your Password</h2>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input type={showPassword ? "text" : "password"} placeholder="Password" value={form.password} onChange={(e) => set("password", e.target.value)} className={`${inputClass(!!getFieldError("password"))} pr-12`} />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:text-slate-300">
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                    {getFieldError("password") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("password")}</p>}
                                </div>

                                {form.password && (
                                    <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                                        {[
                                            { label: "8+ chars", ok: form.password.length >= 8 },
                                            { label: "Uppercase", ok: /[A-Z]/.test(form.password) },
                                            { label: "Lowercase", ok: /[a-z]/.test(form.password) },
                                            { label: "Number", ok: /[0-9]/.test(form.password) },
                                            { label: "Special", ok: /[^A-Za-z0-9]/.test(form.password) },
                                        ].map((r) => (
                                            <span key={r.label} className={`flex items-center gap-1 font-semibold ${r.ok ? "text-emerald-500" : "text-slate-600"}`}>
                                                {r.ok ? <CheckCircle2 size={12}/> : "○"} {r.label}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} className={inputClass(!!getFieldError("confirmPassword"))} />
                                    {getFieldError("confirmPassword") && <p className="text-xs text-red-500 mt-1 pl-2">{getFieldError("confirmPassword")}</p>}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex gap-3 mt-8">
                        {step > 0 && (
                            <Button variant="secondary" onClick={() => setStep(step - 1)} className="flex-1 h-12 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white font-bold">
                                <ArrowLeft size={18} className="mr-2" /> Back
                            </Button>
                        )}
                        {step < 3 ? (
                            <Button onClick={nextStep} className="flex-1 h-12 bg-indigo-600 hover:bg-indigo-500 text-slate-900 dark:text-white font-bold shadow-lg shadow-indigo-500/20">
                                Next <ArrowRight size={18} className="ml-2" />
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} disabled={loading} className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white font-bold shadow-lg shadow-emerald-500/20">
                                {loading ? <Loader2 className="animate-spin" size={18} /> : <>Create Account <ArrowRight size={18} className="ml-2" /></>}
                            </Button>
                        )}
                    </div>

                    <div className="text-center mt-6 text-sm text-slate-500 dark:text-slate-400 font-medium">
                        Already have an account?{" "}
                        <Link href="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors">Sign in</Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
