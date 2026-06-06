"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("");
    const hasFetched = useRef(false);

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setMessage("Missing verification token");
            return;
        }

        if (hasFetched.current) return;
        hasFetched.current = true;

        fetch(`/api/auth/verify-email?token=${token}`)
            .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
            .then(({ ok, data }) => {
                setStatus(ok ? "success" : "error");
                setMessage(data.message || data.error);
            })
            .catch(() => {
                setStatus("error");
                setMessage("Something went wrong. Please try again.");
            });
    }, [token]);

    return (
        <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in-up">
            <CardContent className="pt-10 pb-8 px-8 text-center space-y-6">
                {status === "loading" && (
                    <>
                        <Loader2 size={48} className="text-indigo-500 animate-spin mx-auto mb-6" />
                        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Verifying your email...</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Please wait while we confirm your credentials.</p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <CheckCircle2 size={64} className="text-emerald-500 mx-auto mb-2" />
                        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Email Verified!</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">{message}</p>
                        <div className="pt-4">
                            <Link href="/login" className="block w-full">
                                <Button className="w-full h-12 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold text-sm shadow-lg shadow-emerald-500/20">
                                    Sign In <ArrowRight size={16} className="ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </>
                )}

                {status === "error" && (
                    <>
                        <XCircle size={64} className="text-red-500 mx-auto mb-2" />
                        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Verification Failed</h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">{message}</p>
                        <div className="pt-4">
                            <Link href="/signup" className="block w-full">
                                <Button variant="secondary" className="w-full h-12 bg-slate-800 hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-sm border border-slate-700">
                                    Sign Up Again
                                </Button>
                            </Link>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

export default function VerifyEmailPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B132B] p-4 font-sans selection:bg-emerald-500/30">
            <Suspense fallback={
                <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl">
                    <CardContent className="pt-10 pb-8 px-8 text-center space-y-6">
                        <Loader2 size={48} className="text-indigo-500 animate-spin mx-auto mb-6" />
                        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Loading...</h1>
                    </CardContent>
                </Card>
            }>
                <VerifyEmailContent />
            </Suspense>
        </div>
    );
}
