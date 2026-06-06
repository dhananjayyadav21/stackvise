import { Activity, Construction } from "lucide-react";

export default function SystemHealthPage() {
    return (
        <div className="space-y-6 animate-fade-in max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">System Health</h1>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">Infrastructure monitoring, logs, and gateway statuses.</p>
                </div>
            </div>
            
            <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm p-12 flex flex-col items-center justify-center text-center">
                <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-full mb-4">
                    <Construction size={32} />
                </div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Module Under Construction</h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-md">
                    Advanced node monitoring and realtime MongoDB metrics are currently being implemented. Check back soon.
                </p>
            </div>
        </div>
    );
}
