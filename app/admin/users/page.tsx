"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { Loader2, Search, Shield, ShieldAlert, User as UserIcon } from "lucide-react";

interface User {
    _id: string;
    fullName: string;
    email: string;
    role: "user" | "admin";
    balance: number;
    createdAt: string;
    isVerified: boolean;
    isBlocked: boolean;
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetch("/api/admin/users")
            .then((res) => res.json())
            .then((data) => {
                if (data.users) setUsers(data.users);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredUsers = users.filter(
        (u) =>
            u.fullName.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">User Management</h1>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">View and manage platform users</p>
                </div>
                <div className="bg-[var(--bg-sidebar)] rounded-xl shadow-sm border border-[var(--border-color)] px-4 py-2 flex items-center gap-2 w-64">
                    <Search size={18} className="text-[var(--text-secondary)]" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="bg-transparent outline-none text-[var(--text-primary)] text-sm w-full"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)] font-bold border-b border-[var(--border-color)] uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="px-4 py-3">User</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Balance</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-primary)] font-medium">
                            {filteredUsers.map((user) => (
                                <tr key={user._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-bold border border-indigo-500/20 text-xs">
                                                {user.fullName[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-[var(--text-primary)]">{user.fullName}</p>
                                                <p className="text-[10px] text-[var(--text-secondary)]">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase ${user.role === "admin"
                                                    ? "bg-purple-100 text-purple-600"
                                                    : "bg-gray-100 text-gray-600"
                                                }`}
                                        >
                                            {user.role === "admin" ? <Shield size={10} /> : <UserIcon size={10} />}
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-mono font-bold tabular-nums">
                                        {formatCurrency(user.balance)}
                                    </td>
                                    <td className="px-4 py-3">
                                        {user.isBlocked ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-red-100 text-red-600 uppercase tracking-wider">
                                                <ShieldAlert size={10} /> Blocked
                                            </span>
                                        ) : user.isVerified ? (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold bg-emerald-100 text-emerald-600 uppercase tracking-wider">
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold bg-amber-100 text-amber-600 uppercase tracking-wider">
                                                Pending
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredUsers.length === 0 && (
                    <div className="p-8 text-center text-[var(--text-secondary)]">No users found.</div>
                )}
            </div>
        </div>
    );
}
