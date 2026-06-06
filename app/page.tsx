"use client";

import { Logo } from "@/components/Logo";
import Link from "next/link";
import {
  ArrowRight,
  TrendingUp,
  Shield,
  Zap,
  PieChart,
  Users,
  Menu,
  X,
  LineChart,
  BarChart3,
  Smartphone
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useState, useEffect } from "react";

// Mock Market Data for Ticker
const marketTicker = [
  { symbol: "NIFTY 50", price: "22,514.65", change: 0.85 },
  { symbol: "SENSEX", price: "74,227.63", change: 0.92 },
  { symbol: "RELIANCE", price: "2,987.50", change: 1.2 },
  { symbol: "HDFCBANK", price: "1,452.10", change: -0.4 },
  { symbol: "TCS", price: "3,892.30", change: 2.1 },
  { symbol: "INFY", price: "1,489.90", change: 0.5 },
];

// Stats Data
const stats = [
  { label: "Active Investors", value: "1M+", icon: Users },
  { label: "Daily Volume", value: "$500M+", icon: BarChart3 },
  { label: "Secure Transactions", value: "10M+", icon: Shield },
];

// Features Data
const features = [
  {
    icon: LineChart,
    title: "Advanced Charts",
    description: "Deep dive into market trends with our professional-grade charting tools and technical indicators.",
  },
  {
    icon: Zap,
    title: "Lightning Fast Execution",
    description: "Experience zero-latency order placement. Stay ahead of the market with our high-speed infrastructure.",
  },
  {
    icon: Shield,
    title: "Bank-Grade Security",
    description: "Your assets and data are protected with state-of-the-art encryption and continuous security audits.",
  },
];

export default function LandingPage() {
  const { theme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ fullName: string } | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    // Check auth status
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => setUser(null));

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">

      {/* Navigation */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${scrolled
          ? "bg-[var(--bg-primary)]/90 backdrop-blur-md border-[var(--border-color)] shadow-sm"
          : "bg-[var(--bg-primary)] border-[var(--border-color)]"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <Logo className="h-7 w-auto transition-transform group-hover:scale-105" />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/stocks" className="text-sm font-bold text-[var(--text-secondary)] hover:text-indigo-500 transition-colors">
                Explore
              </Link>
              <Link href="/learn" className="text-sm font-bold text-[var(--text-secondary)] hover:text-indigo-500 transition-colors">
                Learn
              </Link>
              <Link href="/pricing" className="text-sm font-bold text-[var(--text-secondary)] hover:text-indigo-500 transition-colors">
                Pricing
              </Link>
            </div>

            {/* Actions */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="text-sm font-bold text-[var(--text-primary)] hover:text-indigo-500 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm font-bold border border-[var(--border-color)] hover:border-indigo-500/50 transition-all"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-bold text-[var(--text-primary)] hover:text-indigo-500 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="px-5 py-2.5 rounded-lg bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 transition-colors shadow-sm"
                  >
                    Open Account
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {menuOpen && (
          <div className="absolute top-16 left-0 w-full bg-[var(--bg-primary)] border-b border-[var(--border-color)] p-4 md:hidden flex flex-col gap-4 shadow-xl">
            <Link href="/stocks" className="text-sm font-bold p-2 text-[var(--text-primary)]">Explore</Link>
            <Link href="/learn" className="text-sm font-bold p-2 text-[var(--text-primary)]">Learn</Link>
            <hr className="border-[var(--border-color)]" />
            {user ? (
              <>
                <Link href="/dashboard" className="text-sm font-bold p-2 text-[var(--text-primary)]">Dashboard</Link>
                <button onClick={handleLogout} className="w-full text-center py-2.5 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold border border-[var(--border-color)]">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-bold p-2 text-[var(--text-primary)]">Login</Link>
                <Link href="/signup" className="w-full text-center py-2.5 rounded-lg bg-emerald-500 text-white font-bold">
                  Open Account
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Live Market Ticker */}
      <div className="mt-16 w-full bg-[var(--bg-sidebar)] border-b border-[var(--border-color)] overflow-hidden py-2 flex items-center">
        <div className="flex animate-[scroll_30s_linear_infinite] whitespace-nowrap">
          {[...marketTicker, ...marketTicker, ...marketTicker].map((item, i) => (
            <div key={i} className="flex items-center gap-2 mx-6 text-xs font-bold">
              <span className="text-[var(--text-secondary)]">{item.symbol}</span>
              <span className="text-[var(--text-primary)] tabular-nums">{item.price}</span>
              <span className={`tabular-nums flex items-center ${item.change >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                {item.change >= 0 ? <TrendingUp size={10} className="mr-0.5"/> : <TrendingUp size={10} className="mr-0.5 rotate-180"/>}
                {Math.abs(item.change)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="pt-16 pb-20 md:pt-24 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] mb-6 leading-[1.1]">
            All things finance, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">
              right here.
            </span>
          </h1>
          <p className="text-lg text-[var(--text-secondary)] max-w-lg mx-auto md:mx-0 mb-8 font-medium">
            Built for a growing India. Invest in Stocks, Mutual Funds, IPOs, and F&O with zero hidden charges.
          </p>

          <div className="max-w-md mx-auto md:mx-0 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-2 flex items-center shadow-sm">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              className="flex-1 bg-transparent px-4 outline-none text-sm font-medium text-[var(--text-primary)]"
            />
            <Link 
              href="/signup"
              className="px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition-colors whitespace-nowrap"
            >
              Get Started
            </Link>
          </div>
          
          <div className="mt-8 flex items-center justify-center md:justify-start gap-6 text-sm font-bold text-[var(--text-secondary)]">
            <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500"/> Account opening is free</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-500"/> Zero maintenance charges</div>
          </div>
        </div>

        <div className="flex-1 relative w-full max-w-md md:max-w-none">
          <div className="relative z-10 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden aspect-[4/3] flex flex-col">
            <div className="bg-[var(--bg-sidebar)] border-b border-[var(--border-color)] px-4 py-3 flex items-center justify-between">
              <div className="font-bold text-xs flex items-center gap-2">
                <PieChart size={14} className="text-indigo-500"/> 
                Portfolio Overview
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-center">
              <div className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Total Balance</div>
              <div className="text-4xl font-extrabold tabular-nums mb-6">$12,450.00</div>
              
              <div className="space-y-3">
                {[
                  { name: "Apple Inc.", alloc: 45, color: "bg-indigo-500" },
                  { name: "S&P 500 ETF", alloc: 35, color: "bg-emerald-500" },
                  { name: "Cash", alloc: 20, color: "bg-amber-500" },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>{item.name}</span>
                      <span>{item.alloc}%</span>
                    </div>
                    <div className="h-2 w-full bg-[var(--bg-sidebar)] rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{width: `${item.alloc}%`}} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Decorative Accents */}
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -z-10" />
        </div>
      </section>

      {/* Trust Stats */}
      <section className="border-y border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {stats.map((stat, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-12 h-12 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl flex items-center justify-center mb-4 text-emerald-500">
                <stat.icon size={24} />
              </div>
              <div className="text-3xl font-extrabold text-[var(--text-primary)] mb-1">{stat.value}</div>
              <div className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-[var(--text-primary)] mb-4">Professional tools, designed for you.</h2>
          <p className="text-[var(--text-secondary)] font-medium max-w-2xl mx-auto">
            Everything you need to analyze, execute, and track your investments, all in one platform.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center text-indigo-500 mb-6">
                <f.icon size={20} />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{f.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] pt-16 pb-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1">
              <Logo className="h-8 w-auto mb-6" />
              <p className="text-[var(--text-secondary)] text-xs font-medium mb-6 leading-relaxed">
                Empowering millions to take charge of their financial future.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm text-[var(--text-primary)] mb-4 uppercase tracking-wider">Platform</h4>
              <ul className="space-y-3 text-sm font-medium text-[var(--text-secondary)]">
                <li><Link href="/stocks" className="hover:text-emerald-500">Market</Link></li>
                <li><Link href="/pricing" className="hover:text-emerald-500">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm text-[var(--text-primary)] mb-4 uppercase tracking-wider">Company</h4>
              <ul className="space-y-3 text-sm font-medium text-[var(--text-secondary)]">
                <li><Link href="/about" className="hover:text-emerald-500">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-emerald-500">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm text-[var(--text-primary)] mb-4 uppercase tracking-wider">Legal</h4>
              <ul className="space-y-3 text-sm font-medium text-[var(--text-secondary)]">
                <li><Link href="/privacy" className="hover:text-emerald-500">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-emerald-500">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-[var(--border-color)] flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-[var(--text-muted)]">
            <p>© 2026 StakeWise. All rights reserved.</p>
          </div>
        </div>
      </footer>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.33%); }
        }
      `}} />
    </div>
  );
}
