import Navbar from "@/components/Navbar";

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-primary)]">
            <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
                <h1 className="text-4xl font-extrabold text-[var(--text-primary)] mb-6">Transparent Pricing</h1>
                <p className="text-lg text-[var(--text-secondary)] max-w-2xl">We offer clear, competitive pricing with no hidden fees. Pricing plans are currently being finalized.</p>
            </div>
        </div>
    );
}
