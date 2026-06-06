"use client";

import { useEffect, useState } from "react";
import {
    User, Mail, Phone, MapPin, Calendar, CreditCard, Building, FileText, Shield,
    Edit3, Save, X, Lock, Eye, EyeOff, Activity, Clock, Globe, LogOut, CheckCircle2, AlertTriangle, Loader2
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface UserData {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    dob: string;
    address: string;
    bankAccount: string;
    ifscCode: string;
    pan: string;
    role: string;
    isVerified: boolean;
    lastLogin: string;
    lastLoginIP: string;
    createdAt: string;
}

interface LogEntry {
    _id: string;
    action: string;
    detail: string;
    ip: string;
    createdAt: string;
}

export default function ProfilePage() {
    const [user, setUser] = useState<UserData | null>(null);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { showToast } = useToast();
    const [tab, setTab] = useState<"info" | "security">("info");

    const [editForm, setEditForm] = useState({ fullName: "", phone: "", address: "" });
    const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [pwError, setPwError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchUser();
        fetchLogs();
    }, []);

    const fetchUser = async () => {
        try {
            const res = await fetch("/api/auth/me");
            if (res.ok) {
                const data = await res.json();
                setUser(data.user);
                setEditForm({ fullName: data.user.fullName, phone: data.user.phone, address: data.user.address });
            } else {
                window.location.href = "/login";
            }
        } catch {
            window.location.href = "/login";
        } finally {
            setLoading(false);
        }
    };

    const fetchLogs = async () => {
        try {
            const res = await fetch("/api/auth/activity");
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs);
            }
        } catch { /* ignore */ }
    };

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            const res = await fetch("/api/auth/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editForm),
            });
            const data = await res.json();
            if (res.ok) {
                setUser(data.user);
                setEditing(false);
                showToast("Profile updated successfully", "success");
            } else {
                showToast(data.error || "Update failed", "error");
            }
        } catch {
            showToast("Network error", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangePassword = async () => {
        setPwError("");
        if (pwForm.newPassword !== pwForm.confirmPassword) {
            setPwError("Passwords do not match");
            return;
        }
        setIsSaving(true);
        try {
            const res = await fetch("/api/auth/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(pwForm),
            });
            const data = await res.json();
            if (res.ok) {
                setChangingPassword(false);
                setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                showToast("Password changed successfully", "success");
                fetchLogs();
            } else {
                setPwError(data.error || "Failed to change password");
            }
        } catch {
            setPwError("Network error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <div className="w-full mx-auto space-y-5">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end pb-4 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">My Profile</h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Manage your account settings, KYC, and security.</p>
                    </div>
                    <Button onClick={handleLogout} variant="outline" className="mt-3 sm:mt-0 rounded-xl border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-bold transition-all shadow-none text-[10px] h-9 px-3">
                        <LogOut size={14} className="mr-2" /> Logout
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    
                    {/* Left Column: User Card */}
                    <div className="lg:col-span-4 flex flex-col gap-4">
                        <Card className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm rounded-xl overflow-hidden">
                            <CardContent className="p-4 flex flex-col items-center text-center">
                                <div className="w-20 h-20 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4 text-indigo-500">
                                    <User size={32} />
                                </div>
                                <h2 className="text-lg font-extrabold text-[var(--text-primary)] mb-1">{user.fullName}</h2>
                                <p className="text-[10px] font-medium text-[var(--text-secondary)] mb-4">{user.email}</p>

                                <div className="flex flex-col w-full gap-2 mb-4">
                                    <div className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl font-bold text-[10px] uppercase tracking-wider border ${user.isVerified ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-amber-500/10 border-amber-500/20 text-amber-500"}`}>
                                        {user.isVerified ? <CheckCircle2 size={14}/> : <AlertTriangle size={14}/>}
                                        {user.isVerified ? "KYC Verified" : "KYC Pending"}
                                    </div>
                                    <div className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl font-bold text-[10px] uppercase tracking-wider bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                                        <Calendar size={12}/> Member since {new Date(user.createdAt).toLocaleDateString(undefined, {month:'short', year:'numeric'})}
                                    </div>
                                </div>

                                {!editing && (
                                    <Button onClick={() => setEditing(true)} className="w-full h-10 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] text-[10px] font-bold hover:bg-[var(--bg-primary)]">
                                        <Edit3 size={14} className="mr-2" /> Edit Profile
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Tabs & Content */}
                    <div className="lg:col-span-8 flex flex-col gap-4">
                        {/* Tabs */}
                        <div className="flex p-1 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] w-max">
                            {[
                                { key: "info" as const, label: "Personal Info", icon: User },
                                { key: "security" as const, label: "Security", icon: Shield },
                            ].map((t) => (
                                <button
                                    key={t.key}
                                    onClick={() => setTab(t.key)}
                                    className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold transition-all ${tab === t.key ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}
                                >
                                    <t.icon size={16} /> {t.label}
                                </button>
                            ))}
                        </div>

                        {tab === "info" && (
                            <div className="flex flex-col gap-4 animate-fade-in-up">
                                {/* Details */}
                                <Card className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm rounded-xl">
                                    <CardContent className="p-4">
                                        <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">Personal Information</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { icon: User, label: "Full Name", value: user.fullName, key: "fullName", editable: true },
                                                { icon: Mail, label: "Email", value: user.email, key: "email", editable: false },
                                                { icon: Phone, label: "Phone", value: user.phone, key: "phone", editable: true },
                                                { icon: Calendar, label: "Date of Birth", value: user.dob, key: "dob", editable: false },
                                            ].map((f) => (
                                                <div key={f.key}>
                                                    <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 flex items-center gap-1.5"><f.icon size={12} /> {f.label}</div>
                                                    {editing && f.editable ? (
                                                        <input value={editForm[f.key as keyof typeof editForm] || ""} onChange={(e) => setEditForm({ ...editForm, [f.key]: e.target.value })} className="w-full px-3 py-2 text-[10px] rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-indigo-500 transition-colors" />
                                                    ) : (
                                                        <div className="font-extrabold text-xs text-[var(--text-primary)] px-3 py-2 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">{f.value || "—"}</div>
                                                    )}
                                                </div>
                                            ))}
                                            <div className="col-span-1 md:col-span-2">
                                                <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 flex items-center gap-1.5"><MapPin size={12} /> Address</div>
                                                {editing ? (
                                                    <textarea value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} rows={2} className="w-full px-3 py-2 text-[10px] rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-indigo-500 transition-colors resize-none" />
                                                ) : (
                                                    <div className="font-extrabold text-xs text-[var(--text-primary)] px-3 py-2 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">{user.address || "—"}</div>
                                                )}
                                            </div>
                                        </div>

                                        {editing && (
                                            <div className="flex gap-2 mt-6 pt-4 border-t border-[var(--border-color)]">
                                                <Button onClick={handleSaveProfile} disabled={isSaving} className="px-6 h-10 text-[10px] rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-500/20">
                                                    {isSaving ? <Loader2 className="animate-spin" /> : <><Save size={14} className="mr-2" /> Save Changes</>}
                                                </Button>
                                                <Button onClick={() => setEditing(false)} variant="outline" className="px-6 h-10 text-[10px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-sidebar)] hover:bg-[var(--bg-primary)] text-[var(--text-primary)] font-bold">
                                                    Cancel
                                                </Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Financial Details */}
                                <Card className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm rounded-xl">
                                    <CardContent className="p-4">
                                        <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">Financial & KYC Data</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { icon: FileText, label: "PAN Number", value: user.pan },
                                                { icon: CreditCard, label: "Bank Account", value: user.bankAccount ? "••••" + user.bankAccount.slice(-4) : "—" },
                                                { icon: Building, label: "IFSC Code", value: user.ifscCode },
                                            ].map((f) => (
                                                <div key={f.label}>
                                                    <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 flex items-center gap-1.5"><f.icon size={12} /> {f.label}</div>
                                                    <div className="font-extrabold text-[var(--text-primary)] text-xs px-3 py-2 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">{f.value || "—"}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {tab === "security" && (
                            <div className="flex flex-col gap-4 animate-fade-in-up">
                                {/* Change Password */}
                                <Card className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm rounded-xl">
                                    <CardContent className="p-4">
                                        <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">Account Security</h3>
                                        <p className="text-[10px] font-medium text-[var(--text-secondary)] mb-4">Update your password regularly to ensure account safety.</p>

                                        {!changingPassword ? (
                                            <Button onClick={() => setChangingPassword(true)} className="h-10 text-[10px] px-4 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold hover:bg-[var(--bg-primary)]">
                                                <Lock size={14} className="mr-2" /> Change Password
                                            </Button>
                                        ) : (
                                            <div className="flex flex-col gap-3 max-w-sm">
                                                {pwError && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 font-bold text-[10px] flex items-center gap-2"><AlertTriangle size={14}/> {pwError}</div>}
                                                <div className="relative">
                                                    <input type={showPassword ? "text" : "password"} placeholder="Current password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-indigo-500 transition-colors" />
                                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                                <input type="password" placeholder="New password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-indigo-500 transition-colors" />
                                                <input type="password" placeholder="Confirm new password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-indigo-500 transition-colors" />
                                                
                                                <div className="flex gap-2 mt-1">
                                                    <Button onClick={handleChangePassword} disabled={isSaving} className="flex-1 h-10 text-[10px] rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-500/20">
                                                        {isSaving ? <Loader2 className="animate-spin" /> : "Update Password"}
                                                    </Button>
                                                    <Button onClick={() => { setChangingPassword(false); setPwError(""); }} variant="outline" className="flex-1 h-10 text-[10px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-sidebar)] hover:bg-[var(--bg-primary)] text-[var(--text-primary)] font-bold">
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Session Info & Logs */}
                                <Card className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm rounded-xl">
                                    <CardContent className="p-4">
                                        <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                                            <Activity size={16} className="text-indigo-500" /> Recent Security Activity
                                        </h3>
                                        
                                        <div className="grid grid-cols-2 gap-3 mb-6 bg-[var(--bg-primary)] p-3 rounded-xl border border-[var(--border-color)]">
                                            <div>
                                                <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-0.5 flex items-center gap-1"><Clock size={10} /> Last Login</div>
                                                <div className="font-extrabold text-xs text-[var(--text-primary)]">{user.lastLogin ? new Date(user.lastLogin).toLocaleString(undefined, {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'}) : "—"}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-0.5 flex items-center gap-1"><Globe size={10} /> IP Address</div>
                                                <div className="font-extrabold text-xs text-[var(--text-primary)]">{user.lastLoginIP || "—"}</div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            {logs.length === 0 ? (
                                                <p className="text-[10px] font-medium text-[var(--text-secondary)]">No recent activity detected.</p>
                                            ) : (
                                                logs.map((log) => (
                                                    <div key={log._id} className="flex justify-between items-center p-3 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border-color)]">
                                                        <div>
                                                            <p className="font-bold text-[var(--text-primary)] text-[10px] capitalize">{log.action.replace("_", " ")}</p>
                                                            {log.detail && <p className="text-[10px] font-bold text-[var(--text-secondary)] mt-0.5">{log.detail}</p>}
                                                        </div>
                                                        <span className="text-[10px] font-bold text-[var(--text-secondary)] whitespace-nowrap">
                                                            {new Date(log.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
