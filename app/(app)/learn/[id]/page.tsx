"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { lessons } from "@/lib/mock-data";
import { ArrowLeft, Clock, BarChart2, BookOpen, Share2 } from "lucide-react";
import { marked } from "marked";
import AILessonAssistant from "@/components/AILessonAssistant";

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [showToast, setShowToast] = useState(false);
    const lesson = lessons.find((l) => l.id === id);

    if (!lesson) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Lesson Not Found</h2>
                <Link href="/learn" className="text-indigo-500 font-bold hover:underline">
                    Back to Lessons
                </Link>
            </div>
        );
    }

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: lesson.title,
                    text: `Check out this lesson on ${lesson.title}`,
                    url: window.location.href,
                });
            } catch (error) {
                console.log('Error sharing:', error);
            }
        } else {
            try {
                await navigator.clipboard.writeText(window.location.href);
                setShowToast(true);
                setTimeout(() => setShowToast(false), 3000);
            } catch (err) {
                console.error('Failed to copy:', err);
            }
        }
    };

    return (
        <div className="p-3 sm:p-4 lg:p-6 font-sans">
            <div className="w-full mx-auto space-y-5 animate-fade-in relative">
                {/* Toast for Copy Feedback */}
                {showToast && (
                    <div className="fixed top-24 right-4 z-50 px-5 py-3 rounded-xl bg-emerald-500 text-white text-sm font-bold shadow-lg animate-fade-in-up">
                        Link copied to clipboard!
                    </div>
                )}

                {/* Back Button */}
                <Link href="/learn" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                    <ArrowLeft size={16} /> Back to Lessons
                </Link>

                {/* Header */}
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 md:p-6 border-t-4 border-t-indigo-500 shadow-sm">
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                        <div className="flex items-start gap-5">
                            <div className="w-16 h-16 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-4xl flex-shrink-0 shadow-sm">
                            {lesson.icon}
                        </div>
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${lesson.difficulty === "Beginner"
                                        ? "bg-emerald-500/10 text-emerald-500"
                                        : lesson.difficulty === "Intermediate"
                                            ? "bg-amber-500/10 text-amber-500"
                                            : "bg-red-500/10 text-red-500"
                                        }`}>
                                        {lesson.difficulty}
                                    </span>
                                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                                        {lesson.category}
                                    </span>
                            </div>
                            <h1 className="text-2xl md:text-4xl font-extrabold text-[var(--text-primary)] leading-tight mb-2">
                                {lesson.title}
                            </h1>
                            <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
                                <span className="flex items-center gap-1.5 font-medium">
                                    <Clock size={16} /> {lesson.duration} read
                                </span>
                                <span className="flex items-center gap-1.5 font-medium">
                                    <BarChart2 size={16} /> Level: {lesson.difficulty}
                                </span>
                            </div>
                        </div>
                    </div>
                    {/* Share Button */}
                    <button
                            onClick={handleShare}
                            className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-indigo-500 hover:border-indigo-500/50 transition-all shadow-sm"
                            title="Share Lesson"
                        >
                            <Share2 size={16} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 md:p-6 shadow-sm">
                <article className="prose prose-lg dark:prose-invert max-w-none">
                    <div
                        dangerouslySetInnerHTML={{ __html: marked(lesson.content || "") }}
                    />
                </article>

                {/* AI Assistant Section */}
                <div className="mt-10">
                    <AILessonAssistant lesson={lesson} />
                </div>

                    <div className="mt-8 pt-6 border-t border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-primary)]/30 -mx-5 md:-mx-6 -mb-5 md:-mb-6 p-5 md:p-6 rounded-b-2xl">
                        <p className="text-xs font-bold text-[var(--text-secondary)] italic">
                            Congratulations! You've completed this lesson.
                        </p>
                        <Link
                            href="/learn"
                            className="px-4 py-2.5 rounded-xl bg-[var(--text-primary)] hover:bg-[var(--text-primary)]/90 text-[var(--bg-card)] font-bold text-sm shadow-lg shadow-black/10 transition-all flex items-center gap-2"
                        >
                            <BookOpen size={16} /> Complete & Return
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
