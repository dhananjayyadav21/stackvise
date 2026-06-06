"use client";

import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [authChecked, setAuthChecked] = useState(false);

    useEffect(() => {
        fetch("/api/auth/me")
            .then(res => {
                if (!res.ok || res.status === 401) {
                    window.location.href = "/login";
                } else {
                    setAuthChecked(true);
                }
            })
            .catch(() => {
                window.location.href = "/login";
            });
    }, []);

    if (!authChecked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: "100vh" }}>
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="lg:pl-[260px] min-h-screen flex flex-col transition-all duration-300">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <main className="flex-1 w-full">
                    {children}
                </main>
            </div>
        </div>
    );
}
