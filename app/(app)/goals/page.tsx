"use client";

import { useEffect, useState } from "react";
import { useCurrency } from "@/components/CurrencyProvider";
import { Plus, Target, CheckCircle2, AlertCircle, Clock, Home, Car, GraduationCap, Briefcase, Plane, HeartPulse, XCircle, Loader2, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Goal {
    _id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    targetDate: string;
    status: "ON_TRACK" | "BEHIND" | "ACHIEVED";
    icon?: string;
}

export default function GoalsPage() {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [formData, setFormData] = useState({ name: "", targetAmount: "", targetDate: "", icon: "target" });
    const { formatPrice } = useCurrency();

    const [isFundOpen, setIsFundOpen] = useState(false);
    const [isFunding, setIsFunding] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
    const [fundAmount, setFundAmount] = useState("");

    const fetchGoals = () => {
        fetch("/api/goals")
            .then(res => res.json())
            .then(data => {
                setGoals(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    const handleFundGoal = async () => {
        if (!selectedGoal || !fundAmount || parseFloat(fundAmount) <= 0) return;
        setIsFunding(true);
        try {
            const res = await fetch("/api/goals", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ goalId: selectedGoal._id, amountToFund: parseFloat(fundAmount) })
            });
            const data = await res.json();
            if (res.ok) {
                setIsFundOpen(false);
                setFundAmount("");
                setSelectedGoal(null);
                fetchGoals();
            } else {
                alert(data.error || "Failed to fund goal");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsFunding(false);
        }
    };

    const handleDeleteGoal = async (goalId: string) => {
        if (!confirm("Are you sure you want to delete this goal? Any accumulated funds will be refunded to your wallet balance.")) return;
        try {
            const res = await fetch(`/api/goals?goalId=${goalId}`, {
                method: "DELETE"
            });
            const data = await res.json();
            if (res.ok) {
                fetchGoals();
            } else {
                alert(data.error || "Failed to delete goal");
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    const handleCreateGoal = async () => {
        if (!formData.name || !formData.targetAmount || !formData.targetDate) return;
        setIsCreating(true);
        try {
            const res = await fetch("/api/goals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setIsCreateOpen(false);
                setFormData({ name: "", targetAmount: "", targetDate: "", icon: "target" });
                fetchGoals();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsCreating(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
    };

    const getGoalIcon = (category?: string) => {
        switch (category?.toUpperCase()) {
            case 'HOUSE': return <Home size={24} className="text-emerald-500" />;
            case 'CAR': return <Car size={24} className="text-indigo-500" />;
            case 'EDUCATION': return <GraduationCap size={24} className="text-blue-500" />;
            case 'RETIREMENT': return <Briefcase size={24} className="text-amber-500" />;
            case 'VACATION': return <Plane size={24} className="text-cyan-500" />;
            case 'WEDDING': return <HeartPulse size={24} className="text-pink-500" />;
            default: return <Target size={24} className="text-emerald-500" />;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <motion.div 
                className="w-full mx-auto space-y-5"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Header Section */}
                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end pb-4 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">Goal-Based Investing</h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Map your investments to life milestones.</p>
                    </div>
                    <Button onClick={() => setIsCreateOpen(true)} className="rounded-xl h-9 text-[10px] px-4 mt-3 sm:mt-0 bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/20">
                        <Plus size={14} className="mr-1.5" /> Create New Goal
                    </Button>
                </motion.div>

                {/* Goals Grid */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {goals.length === 0 ? (
                        <div className="col-span-full p-6 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] flex flex-col items-center justify-center text-center shadow-sm">
                            <Target size={48} className="text-[var(--text-muted)] mb-4" />
                            <h3 className="text-lg font-extrabold mb-2 text-[var(--text-primary)]">No Goals Set</h3>
                            <p className="text-[10px] text-[var(--text-secondary)] font-medium mb-6 max-w-md leading-relaxed">
                                Setting specific financial targets increases your likelihood of achieving them. Start your first goal today and let our AI optimize your portfolio.
                            </p>
                            <Button onClick={() => setIsCreateOpen(true)} className="px-6 h-10 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/20">
                                Set a Goal
                            </Button>
                        </div>
                    ) : (
                        goals.map(goal => {
                            const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                            const targetDate = new Date(goal.targetDate);
                            const monthsLeft = Math.max(0, (targetDate.getFullYear() - new Date().getFullYear()) * 12 + (targetDate.getMonth() - new Date().getMonth()));
                            const monthlyReq = (goal.targetAmount - goal.currentAmount) / (monthsLeft || 1);
                            
                            return (
                                <Card key={goal._id} className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm hover:border-emerald-500/30 transition-all cursor-pointer group overflow-hidden">
                                    <CardContent className="p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="w-10 h-10 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center shadow-sm">
                                                {getGoalIcon(goal.icon || goal.name)}
                                            </div>
                                            {goal.status === "ON_TRACK" ? (
                                                <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-lg">
                                                    <CheckCircle2 size={12} /> On Track
                                                </span>
                                            ) : goal.status === "BEHIND" ? (
                                                <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 px-2 py-1 rounded-lg">
                                                    <AlertCircle size={12} /> Behind
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 px-2 py-1 rounded-lg">
                                                    <CheckCircle2 size={12} /> Achieved
                                                </span>
                                            )}
                                        </div>
                                        
                                        <h3 className="text-sm font-extrabold mb-0.5 text-[var(--text-primary)]">{goal.name}</h3>
                                        <p className="text-[10px] font-bold text-[var(--text-secondary)] flex items-center gap-1 mb-4">
                                            <Clock size={12} /> {monthsLeft} months left ({targetDate.getFullYear()})
                                        </p>

                                        <div className="space-y-2 mb-4">
                                            <div className="flex justify-between text-[10px]">
                                                <span className="font-extrabold tabular-nums text-[var(--text-primary)]">{formatPrice(goal.currentAmount)}</span>
                                                <span className="font-bold tabular-nums text-[var(--text-secondary)]">{formatPrice(goal.targetAmount)}</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-[var(--border-color)] rounded-full overflow-hidden">
                                                <motion.div 
                                                    className="h-full bg-emerald-500 rounded-full" 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${progress}%` }}
                                                    transition={{ duration: 1, delay: 0.2 }}
                                                />
                                            </div>
                                            <div className="text-right text-[9px] text-emerald-500 font-extrabold uppercase">{progress}% Funded</div>
                                        </div>

                                        <div className="pt-3 border-t border-[var(--border-color)] bg-[var(--bg-primary)]/50 -mx-4 -mb-4 p-4 space-y-3">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-0.5">Monthly SIP</span>
                                                    <span className="font-extrabold text-[10px] text-[var(--text-primary)] tabular-nums truncate block">{formatPrice(monthlyReq)}</span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-0.5">Probability</span>
                                                    <span className={`font-extrabold text-[10px] tabular-nums block ${goal.status === 'ON_TRACK' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                        {goal.status === 'ON_TRACK' ? '85%' : '42%'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 pt-2 border-t border-[var(--border-color)]/60">
                                                <Button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedGoal(goal);
                                                        setIsFundOpen(true);
                                                    }}
                                                    className="flex-1 h-8 rounded-lg text-[10px] font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
                                                >
                                                    Add Funds
                                                </Button>
                                                <Button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteGoal(goal._id);
                                                    }}
                                                    variant="outline"
                                                    className="h-8 w-8 p-0 rounded-lg border-red-500/20 hover:bg-red-500/10 text-red-500 flex items-center justify-center"
                                                >
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    )}
                </motion.div>
            </motion.div>

            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
                    <div className="w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden">
                        <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/50 flex justify-between items-center">
                            <h2 className="font-extrabold text-[var(--text-primary)] text-sm flex items-center gap-2">
                                <Target size={16} className="text-emerald-500" /> Create Financial Goal
                            </h2>
                            <button onClick={() => setIsCreateOpen(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                                <XCircle size={18} />
                            </button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 block">Goal Name</label>
                                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Dream House" className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 block">Target Amount</label>
                                <input type="number" value={formData.targetAmount} onChange={e => setFormData({ ...formData, targetAmount: e.target.value })} placeholder="0" className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 block">Target Date</label>
                                <input type="date" value={formData.targetDate} onChange={e => setFormData({ ...formData, targetDate: e.target.value })} className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 block">Category</label>
                                <select value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500">
                                    <option value="target">General Goal</option>
                                    <option value="house">House / Real Estate</option>
                                    <option value="car">Vehicle / Car</option>
                                    <option value="education">Education</option>
                                    <option value="retirement">Retirement</option>
                                    <option value="vacation">Vacation / Travel</option>
                                    <option value="wedding">Wedding / Event</option>
                                </select>
                            </div>
                            <Button disabled={isCreating} onClick={handleCreateGoal} className="w-full h-10 text-xs font-bold rounded-xl text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 mt-2">
                                {isCreating ? <Loader2 className="animate-spin" /> : "Save Goal"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {isFundOpen && selectedGoal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
                    <div className="w-full max-w-sm bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden">
                        <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-sidebar)]/50 flex justify-between items-center">
                            <h2 className="font-extrabold text-[var(--text-primary)] text-sm flex items-center gap-2">
                                <Plus size={16} className="text-emerald-500" /> Fund Goal: {selectedGoal.name}
                            </h2>
                            <button onClick={() => { setIsFundOpen(false); setSelectedGoal(null); setFundAmount(""); }} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                                <XCircle size={18} />
                            </button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="flex justify-between text-[10px] bg-[var(--bg-primary)] p-3 rounded-lg border border-[var(--border-color)]">
                                <span className="text-[var(--text-secondary)] font-bold">Target:</span>
                                <span className="font-extrabold text-[var(--text-primary)] tabular-nums">{formatPrice(selectedGoal.targetAmount)}</span>
                            </div>
                            <div className="flex justify-between text-[10px] bg-[var(--bg-primary)] p-3 rounded-lg border border-[var(--border-color)] mt-1">
                                <span className="text-[var(--text-secondary)] font-bold">Currently Funded:</span>
                                <span className="font-extrabold text-[var(--text-primary)] tabular-nums">{formatPrice(selectedGoal.currentAmount)}</span>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1 block">Amount to Allocate</label>
                                <input 
                                    type="number" 
                                    value={fundAmount} 
                                    onChange={e => setFundAmount(e.target.value)} 
                                    placeholder="0.00" 
                                    className="w-full px-4 py-2.5 text-xs rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold outline-none focus:border-emerald-500" 
                                />
                            </div>
                            <Button 
                                disabled={isFunding} 
                                onClick={handleFundGoal} 
                                className="w-full h-10 text-xs font-bold rounded-xl text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 mt-2"
                            >
                                {isFunding ? <Loader2 className="animate-spin" /> : "Confirm Allocation"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
