"use client";

import { useState } from "react";

import { Search, Filter, CheckCircle2, XCircle, Clock, ShieldCheck, X, Loader2 } from "lucide-react";

export default function KYCClient({ initialUsers, counts }: { initialUsers: any[], counts: any }) {
    const [users, setUsers] = useState(initialUsers);
    const [search, setSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isUpdating, setIsUpdating] = useState(false);

    const filteredUsers = users.filter(u => 
        u.fullName.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (u.pan && u.pan.toLowerCase().includes(search.toLowerCase()))
    );

    const handleUpdateStatus = async (status: "VERIFIED" | "REJECTED") => {
        if (!selectedUser) return;
        setIsUpdating(true);
        try {
            const res = await fetch("/api/admin/kyc", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: selectedUser._id, status })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setUsers(users.map(u => u._id === selectedUser._id ? { ...u, kycStatus: status } : u));
            setSelectedUser(null);
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">KYC Management</h1>
                    <p className="text-[var(--text-secondary)] mt-1">Review and verify user identity documents.</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-xs text-[var(--text-secondary)] font-bold uppercase tracking-wider">Pending Review</p>
                            <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">{counts.pending}</h3>
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                            <CheckCircle2 size={24} />
                        </div>
                        <div>
                            <p className="text-xs text-[var(--text-secondary)] font-bold uppercase tracking-wider">Verified Users</p>
                            <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">{counts.verified}</h3>
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-500/10 text-red-500 rounded-xl">
                            <XCircle size={24} />
                        </div>
                        <div>
                            <p className="text-xs text-[var(--text-secondary)] font-bold uppercase tracking-wider">Rejected Apps</p>
                            <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">{counts.rejected}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Data Grid */}
            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-primary)]/30">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search by name, PAN, or email..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)] font-bold border-b border-[var(--border-color)] uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="px-4 py-3">User Details</th>
                                <th className="px-4 py-3">PAN Number</th>
                                <th className="px-4 py-3">Date of Birth</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Submitted Date</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-primary)] font-medium">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-secondary)]">
                                        No KYC applications found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user: any) => (
                                    <tr key={user._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="font-bold text-[var(--text-primary)]">{user.fullName}</div>
                                            <div className="text-[10px] text-[var(--text-secondary)]">{user.email} • {user.phone}</div>
                                        </td>
                                        <td className="px-4 py-3 font-mono">{user.pan || 'N/A'}</td>
                                        <td className="px-4 py-3">{user.dob}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                                user.kycStatus === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-500' :
                                                user.kycStatus === 'REJECTED' ? 'bg-red-500/10 text-red-500' :
                                                'bg-amber-500/10 text-amber-500'
                                            }`}>
                                                {user.kycStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-secondary)]">
                                            {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {user.kycStatus === "PENDING" ? (
                                                <button onClick={() => setSelectedUser(user)} className="text-indigo-500 hover:text-indigo-400 font-bold text-xs bg-indigo-500/10 px-4 py-1.5 rounded-lg transition-colors">
                                                    Review
                                                </button>
                                            ) : (
                                                <span className="text-[var(--text-muted)] text-[10px] uppercase font-bold">Processed</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Review Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl animate-fade-in-up">
                        <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-sidebar)]/50 rounded-t-2xl">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg"><ShieldCheck size={20}/></div>
                                <div>
                                    <h3 className="font-bold text-[var(--text-primary)]">Review KYC Application</h3>
                                    <p className="text-[10px] text-[var(--text-secondary)]">Ref: {selectedUser._id}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedUser(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><X size={20}/></button>
                        </div>
                        
                        <div className="p-4 space-y-6">
                            <div className="grid grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Full Name</span>
                                    <p className="font-bold text-[var(--text-primary)]">{selectedUser.fullName}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Date of Birth</span>
                                    <p className="font-bold text-[var(--text-primary)]">{selectedUser.dob}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">PAN Number</span>
                                    <p className="font-mono font-bold text-indigo-500">{selectedUser.pan}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Contact</span>
                                    <p className="font-bold text-[var(--text-primary)]">{selectedUser.phone}</p>
                                </div>
                            </div>

                            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                                    Ensure the details match the provided identity documents exactly before approving. This action is irreversible.
                                </p>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button 
                                    disabled={isUpdating}
                                    onClick={() => handleUpdateStatus("REJECTED")}
                                    className="flex-1 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    {isUpdating ? <Loader2 className="animate-spin" size={18}/> : <XCircle size={18}/>} Reject
                                </button>
                                <button 
                                    disabled={isUpdating}
                                    onClick={() => handleUpdateStatus("VERIFIED")}
                                    className="flex-1 px-4 py-2.5 bg-emerald-500 text-white hover:bg-emerald-600 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    {isUpdating ? <Loader2 className="animate-spin" size={18}/> : <CheckCircle2 size={18}/>} Verify & Approve
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
