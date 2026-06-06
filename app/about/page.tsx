export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-primary)]">
            <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
                <h1 className="text-4xl font-extrabold text-[var(--text-primary)] mb-6">About Us</h1>
                <p className="text-lg text-[var(--text-secondary)] max-w-2xl">We are building the future of institutional-grade trading platforms for everyone.</p>
            </div>
        </div>
    );
}
