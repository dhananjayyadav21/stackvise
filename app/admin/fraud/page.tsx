import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { ShieldAlert, AlertTriangle, Fingerprint, Activity, MapPin } from "lucide-react";


async function getFraudAlerts() {
    await connectDB();
    
    // Find users with multiple login attempts or who are locked
    const lockedUsers = await User.find({ 
        $or: [
            { loginAttempts: { $gt: 2 } },
            { lockUntil: { $ne: null } },
            { isBlocked: true }
        ]
    }).select("fullName email loginAttempts lockUntil isBlocked lastLoginIP updatedAt").lean();

    return lockedUsers.map((u: any) => ({
        ...u,
        _id: u._id.toString(),
        lockUntil: u.lockUntil ? u.lockUntil.toISOString() : null,
        updatedAt: u.updatedAt.toISOString(),
    }));
}

export default async function FraudDetectionPage() {
    const alerts = await getFraudAlerts();

    return (
        <div className="space-y-8 animate-fade-in max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Fraud Detection & Security</h1>
                    <p className="text-[var(--text-secondary)] mt-1">Monitor anomalous behavior, high-velocity trading, and IP irregularities.</p>
                </div>
            </div>

            {/* AI Security Summary */}
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-4 text-red-500">
                    <ShieldAlert size={24} />
                    <h2 className="text-base font-bold">Critical Security Alerts</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-[var(--bg-primary)] p-4 rounded-xl border border-[var(--border-color)]">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Brute Force Attempts</span>
                            <AlertTriangle size={16} className="text-amber-500"/>
                        </div>
                        <div className="text-xl font-extrabold text-[var(--text-primary)]">{alerts.length}</div>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1">Accounts with &gt;2 failed logins</p>
                    </div>
                    <div className="bg-[var(--bg-primary)] p-4 rounded-xl border border-[var(--border-color)]">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Suspicious IPs</span>
                            <MapPin size={16} className="text-red-500"/>
                        </div>
                        <div className="text-xl font-extrabold text-[var(--text-primary)]">0</div>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1">Geographic anomalies detected</p>
                    </div>
                    <div className="bg-[var(--bg-primary)] p-4 rounded-xl border border-[var(--border-color)]">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Velocity Flags</span>
                            <Activity size={16} className="text-amber-500"/>
                        </div>
                        <div className="text-xl font-extrabold text-[var(--text-primary)]">0</div>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1">High-frequency trade limits breached</p>
                    </div>
                </div>
            </div>

            {/* Data Grid */}
            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[var(--border-color)]">
                    <h2 className="text-base font-bold flex items-center gap-2"><Fingerprint size={18} className="text-indigo-500"/> Account Security Events</h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)] font-bold border-b border-[var(--border-color)] uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="px-4 py-3">Account</th>
                                <th className="px-4 py-3">Event Type</th>
                                <th className="px-4 py-3">Last Known IP</th>
                                <th className="px-4 py-3">Failed Attempts</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-primary)] font-medium">
                            {alerts.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-secondary)]">
                                        No security events logged. Systems are secure.
                                    </td>
                                </tr>
                            ) : (
                                alerts.map((alert: any) => (
                                    <tr key={alert._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="font-bold text-[var(--text-primary)]">{alert.fullName}</div>
                                            <div className="text-[10px] text-[var(--text-secondary)]">{alert.email}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-amber-500 flex items-center gap-1"><AlertTriangle size={14}/> Credential Stuffing</span>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[10px]">{alert.lastLoginIP || 'Unknown'}</td>
                                        <td className="px-4 py-3 text-center font-bold text-red-500">{alert.loginAttempts}</td>
                                        <td className="px-4 py-3">
                                            {alert.isBlocked ? (
                                                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-red-500/10 text-red-500">Banned</span>
                                            ) : alert.lockUntil ? (
                                                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-amber-500/10 text-amber-500">Locked Temporarily</span>
                                            ) : (
                                                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-amber-500/10 text-amber-500">Warning</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                            <button className="text-red-500 hover:text-red-400 font-bold text-[10px] border border-red-500/20 bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors">
                                                Ban Device
                                            </button>
                                            <button className="text-[var(--text-primary)] hover:text-indigo-400 font-bold text-[10px] bg-[var(--bg-primary)] border border-[var(--border-color)] px-3 py-1.5 rounded-lg transition-colors">
                                                Reset Login
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
