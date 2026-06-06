import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
    LayoutDashboard,
    Package,
    Users,
    Settings,
    LogOut,
    PlusCircle,
    LineChart,
    ShieldCheck,
    ShieldAlert,
    Wallet,
    Activity
} from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
        redirect("/dashboard");
    }

    return (
        <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-[var(--bg-sidebar)] border-r border-[var(--border-color)] flex flex-col fixed h-full z-10">
                <div className="p-6 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
                        <Package />
                        <span>Admin</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    <Link href="/admin/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold transition-colors text-xs">
                        <LayoutDashboard size={16} />
                        Dashboard
                    </Link>

                    <div className="pt-4 pb-2 px-3 text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                        Management
                    </div>

                    <Link href="/admin/stocks" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <Package size={16} />
                        Stocks & Inventory
                    </Link>

                    <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <Users size={16} />
                        User Analytics
                    </Link>

                    <Link href="/admin/revenue" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <LineChart size={16} />
                        Revenue Analytics
                    </Link>

                    <Link href="/admin/kyc" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <ShieldCheck size={16} />
                        KYC Management
                    </Link>

                    <Link href="/admin/fraud" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <ShieldAlert size={16} />
                        Fraud Detection
                    </Link>

                    <Link href="/admin/wallets" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <Wallet size={16} />
                        Wallet Monitoring
                    </Link>

                    <Link href="/admin/system" className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-xs">
                        <Activity size={16} />
                        System Health
                    </Link>

                    <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] font-medium transition-colors text-left text-xs">
                        <Settings size={16} />
                        Settings
                    </button>
                </nav>

                <div className="p-4 border-t border-[var(--border-color)]">
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-bold text-xs">
                            {user.fullName[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">{user.fullName}</p>
                            <p className="text-[10px] text-[var(--text-secondary)] truncate">Administrator</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-4 lg:p-6">
                {children}
            </main>
        </div>
    );
}
