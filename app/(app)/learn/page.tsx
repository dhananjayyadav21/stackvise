"use client";

import { useState } from "react";
import Link from "next/link";
import { lessons } from "@/lib/mock-data";
import { BookOpen, Clock, ChevronDown, ChevronUp } from "lucide-react";

type DifficultyFilter = "All" | "Beginner" | "Intermediate" | "Advanced";

export default function LearnPage() {
    const [filter, setFilter] = useState<DifficultyFilter>("All");
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const filtered = filter === "All" ? lessons : lessons.filter((l) => l.difficulty === filter);

    return (
        <div className="p-3 sm:p-4 lg:p-4 font-sans">
            <div className="w-full mx-auto space-y-5">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end pb-4 border-b border-[var(--border-color)]">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">Learn Investing</h1>
                        <p className="text-[var(--text-secondary)] text-[10px] mt-1">Beginner-friendly lessons to build your wealth-creation knowledge.</p>
                    </div>
                </div>

                {/* Difficulty Filter */}
                <div className="flex flex-wrap gap-2">
                    {(["All", "Beginner", "Intermediate", "Advanced"] as DifficultyFilter[]).map((d) => (
                        <button
                            key={d}
                            onClick={() => setFilter(d)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all shadow-sm ${filter === d
                                ? "bg-[var(--text-primary)] text-[var(--bg-background)] border border-transparent"
                                : "bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-indigo-500/50 hover:text-indigo-500"
                                }`}
                        >
                            {d}
                        </button>
                    ))}
                </div>

                {/* Lesson Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((lesson, i) => (
                        <div
                            key={lesson.id}
                            className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-4 cursor-pointer hover:border-indigo-500/30 hover:shadow-lg transition-all group shadow-sm"
                            style={{ animationDelay: `${i * 0.05}s` }}
                            onClick={() => setExpandedId(expandedId === lesson.id ? null : lesson.id)}
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-lg flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                                    {lesson.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                        <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-0.5 leading-snug group-hover:text-indigo-500 transition-colors">
                                            {lesson.title}
                                        </h3>
                                        <div className="text-[var(--text-secondary)] mt-0.5">
                                            {expandedId === lesson.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 mb-2 items-center">
                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-secondary)]">
                                            <Clock size={12} /> {lesson.duration}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${lesson.difficulty === "Beginner"
                                            ? "bg-emerald-500/10 text-emerald-500"
                                            : lesson.difficulty === "Intermediate"
                                                ? "bg-amber-500/10 text-amber-500"
                                                : "bg-red-500/10 text-red-500"
                                            }`}>
                                            {lesson.difficulty}
                                        </span>
                                        <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">• {lesson.category}</span>
                                </div>

                                    {expandedId === lesson.id && (
                                        <div className="animate-fade-in mt-3 pt-3 border-t border-[var(--border-color)]">
                                            <p className="text-[10px] font-medium text-[var(--text-secondary)] leading-relaxed mb-4">
                                                {lesson.description}
                                            </p>
                                            <Link
                                                href={`/learn/${lesson.id}`}
                                                className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl text-xs bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 text-[var(--bg-card)] font-bold shadow-lg shadow-black/10 transition-all no-underline"
                                            >
                                                <BookOpen size={16} /> Start Lesson
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
