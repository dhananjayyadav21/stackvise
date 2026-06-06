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
  Smartphone,
  CheckCircle2,
  Search,
  BookOpen,
  PlayCircle
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useState, useEffect } from "react";

export default function LandingPage() {
  const { theme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ fullName: string } | null>(null);
  const [marketTicker, setMarketTicker] = useState<any[]>([]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => setUser(null));

    // Fetch live market ticker data
    fetch("/api/stocks")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setMarketTicker(data.slice(0, 10).map(stock => ({
            symbol: stock.symbol,
            price: stock.price.toFixed(2),
            change: stock.changePercent || 0,
          })));
        } else {
          // Fallback real-world data if DB is empty
          setMarketTicker([
            { symbol: "NIFTY 50", price: "24150.25", change: 0.52 },
            { symbol: "TCS", price: "3954.20", change: 1.15 },
            { symbol: "RELIANCE", price: "2987.50", change: 1.16 },
            { symbol: "AAPL", price: "189.84", change: 1.31 },
            { symbol: "GOOGL", price: "141.80", change: -0.67 },
            { symbol: "NVDA", price: "495.22", change: 2.65 },
            { symbol: "META", price: "353.96", change: 2.08 },
            { symbol: "TSLA", price: "248.42", change: -2.09 }
          ]);
        }
      })
      .catch(() => {
        setMarketTicker([
            { symbol: "NIFTY 50", price: "24150.25", change: 0.52 },
            { symbol: "TCS", price: "3954.20", change: 1.15 },
            { symbol: "RELIANCE", price: "2987.50", change: 1.16 },
            { symbol: "AAPL", price: "189.84", change: 1.31 },
            { symbol: "GOOGL", price: "141.80", change: -0.67 },
            { symbol: "NVDA", price: "495.22", change: 2.65 }
        ]);
      });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-500/30">
      {/* Live Market Ticker (Top Bar) */}
      <div className="w-full bg-[#0d1216] text-white border-b border-white/10 overflow-hidden py-2 flex items-center z-50 relative">
        <div className="flex animate-[scroll_40s_linear_infinite] whitespace-nowrap">
          {[...marketTicker, ...marketTicker, ...marketTicker, ...marketTicker].map((item, i) => (
            <div key={i} className="flex items-center gap-3 mx-6 text-sm font-bold">
              <span className="text-slate-400">{item.symbol}</span>
              <span className="text-white tabular-nums">{item.price}</span>
              <span className={`tabular-nums flex items-center ${item.change >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                {item.change >= 0 ? <TrendingUp size={12} className="mr-1"/> : <TrendingUp size={12} className="mr-1 rotate-180"/>}
                {Math.abs(item.change)}%
              </span>
            </div>
          ))}
          {marketTicker.length === 0 && (
            <div className="text-sm font-bold text-slate-400 mx-6">Loading Live Market Data...</div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className={`sticky top-0 w-full z-40 transition-all duration-300 border-b ${scrolled ? "bg-white/95 backdrop-blur-md border-slate-200 shadow-sm" : "bg-white border-slate-100"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2 group">
                <Logo className="h-8 md:h-10 w-auto transition-transform group-hover:scale-105" />
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input type="text" placeholder="What are you looking for today?" className="pl-10 pr-4 py-2 w-72 rounded-full bg-slate-100 border-none outline-none text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 transition-all" />
              </div>
              {user ? (
                <div className="flex items-center gap-4 border-l border-slate-200 pl-4">
                  <Link href="/dashboard" className="text-[13px] font-bold text-slate-900 hover:text-emerald-600 transition-colors">Dashboard</Link>
                  <div className="flex items-center gap-2 cursor-pointer group relative">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm">
                      {user.fullName ? user.fullName.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col overflow-hidden">
                       <div className="p-3 border-b border-slate-100">
                          <div className="text-sm font-bold text-slate-900">{user.fullName}</div>
                          <div className="text-xs text-slate-500">Investor Account</div>
                       </div>
                       <button onClick={handleLogout} className="p-3 text-left text-sm font-bold text-red-600 hover:bg-slate-50 transition-colors">Log out</button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link href="/login" className="px-6 py-2.5 rounded-full bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/25">Login / Register</Link>
              )}
            </div>

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-slate-900 hover:bg-slate-100">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="absolute top-full left-0 w-full bg-white border-b border-slate-200 p-4 md:hidden flex flex-col gap-4 shadow-xl">
            {user ? (
              <>
                <Link href="/dashboard" className="text-sm font-bold p-2 text-slate-900">Dashboard</Link>
                <button onClick={handleLogout} className="w-full text-center py-2.5 rounded-xl bg-slate-100 text-slate-900 font-bold">Logout</button>
              </>
            ) : (
              <Link href="/login" className="w-full text-center py-2.5 rounded-xl bg-emerald-500 text-white font-bold">Login / Register</Link>
            )}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4 max-w-7xl mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white mb-8 shadow-sm">
           <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
           <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">New Features Added</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 mb-6 leading-[1.1]">
          Invest in your future, <br />
          <span className="text-slate-900">without limits.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 max-w-[680px] mx-auto mb-10 font-medium leading-relaxed">
          Join the fastest growing platform for fractional investing. Build a diverse portfolio of US stocks and ETFs starting with just $1.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-4">
           <Link href="/signup" className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#111827] hover:bg-black text-white font-bold text-[15px] transition-all w-full sm:w-auto shadow-lg shadow-black/10">
             Open Free Account <ArrowRight className="ml-2" size={18} />
           </Link>
           <Link href="/stocks" className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-slate-50/50 hover:bg-slate-100 text-[#111827] font-bold text-[15px] transition-all border border-slate-200 w-full sm:w-auto">
             Explore Stocks
           </Link>
        </div>
      </section>

      {/* Ecosystem Collage Image */}
      <section className="px-4 max-w-[1200px] mx-auto mb-20 relative">
         <div className="w-full relative rounded-2xl overflow-hidden shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-slate-100 bg-white">
            <img src="/images/home/ecosystem.png" alt="StakeWise Ecosystem" className="w-full h-auto object-cover" />
         </div>
      </section>
      {/* Investing Made Simple */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20 px-4">
          <div className="flex-1">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-slate-900 leading-tight">
              Investing made <br/>
              <span className="text-emerald-600">simple and efficient.</span>
            </h2>
            <p className="text-slate-600 font-medium mb-10 max-w-md text-base leading-relaxed">
              Our platform is designed for everyone. Whether you are a complete beginner or a seasoned pro, we have the tools you need to build wealth without limits.
            </p>
            
            <div className="space-y-6">
              {[
                { num: "01", title: "Create Account", desc: "Sign up in minutes with just your email. No paperwork required." },
                { num: "02", title: "Link Bank", desc: "Securely connect your funding source to start investing instantly." },
                { num: "03", title: "Start Growing", desc: "Build your portfolio with stocks, ETFs, and automated strategies." }
              ].map((step, i) => (
                <div key={i} className="flex gap-5">
                  <div className="text-2xl font-bold text-slate-200 select-none mt-0.5">{step.num}</div>
                  <div>
                    <h4 className="font-bold text-[15px] text-slate-900 mb-1">{step.title}</h4>
                    <p className="text-[13px] text-slate-500 font-medium">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 w-full lg:max-w-xl mx-auto relative group">
            <div className="bg-[#1C1F2E] rounded-[24px] shadow-2xl overflow-hidden border border-slate-800 transition-transform duration-500 group-hover:-translate-y-2">
              {/* Mockup Header */}
              <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6 flex justify-between items-center text-white">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                     <TrendingUp size={20} className="text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-[17px] tracking-tight">Investment Dashboard</div>
                    <div className="text-[13px] text-white/80 font-medium">Real-time Analytics</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-[22px] tracking-tight">$524.8K</div>
                  <div className="text-[13px] font-bold text-emerald-300 flex items-center justify-end gap-1"><ArrowRight size={12} className="-rotate-45" /> 24.8%</div>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#242736] rounded-[16px] p-5 border border-white/5">
                  <div className="text-[13px] font-medium text-indigo-200 mb-1">Stocks Owned</div>
                  <div className="text-2xl font-extrabold text-white">1,247</div>
                </div>
                <div className="bg-[#242736] rounded-[16px] p-5 border border-white/5">
                  <div className="text-[13px] font-medium text-purple-200 mb-1">Dividends</div>
                  <div className="text-2xl font-extrabold text-white">$2.4K</div>
                </div>

                <div className="col-span-1 bg-[#242736] rounded-[16px] p-5 border border-white/5 h-44 flex flex-col justify-between">
                  <div className="text-[14px] font-bold text-white mb-2">Performance</div>
                  <div className="flex items-end flex-1 gap-2.5 w-full">
                    {[30, 45, 60, 40, 70, 65, 85, 90].map((h, i) => (
                      <div key={i} className="flex-1 bg-gradient-to-t from-indigo-500 to-purple-400 rounded-t-sm opacity-90" style={{height: `${h}%`}}></div>
                    ))}
                  </div>
                </div>

                <div className="col-span-1 bg-[#242736] rounded-[16px] p-5 border border-white/5 h-44 flex flex-col items-center justify-center">
                   <div className="w-24 h-24 rounded-full border-[6px] border-[#1C1F2E] relative flex items-center justify-center shrink-0">
                       <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <circle cx="42" cy="42" r="42" fill="none" stroke="#242736" strokeWidth="6" />
                          <circle cx="42" cy="42" r="42" fill="none" stroke="url(#gradient)" strokeWidth="6" strokeDasharray="264" strokeDashoffset="79" strokeLinecap="round" />
                          <defs>
                             <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#ec4899" />
                                <stop offset="100%" stopColor="#8b5cf6" />
                             </linearGradient>
                          </defs>
                       </svg>
                       <div className="text-center z-10">
                          <div className="text-lg font-bold text-white leading-tight">70%</div>
                          <div className="text-[10px] text-indigo-200">Allocated</div>
                       </div>
                   </div>
                </div>

                <div className="col-span-1 sm:col-span-2 bg-[#242736] rounded-[16px] p-5 border border-white/5">
                   <div className="text-[14px] font-bold text-white mb-4">Portfolio Mix</div>
                   <div className="space-y-4">
                      <div>
                        <div className="text-[13px] font-medium flex justify-between text-slate-300 mb-2"><span>Tech Stocks</span> <span className="font-bold text-indigo-300">45%</span></div>
                        <div className="h-1.5 bg-[#1C1F2E] rounded-full overflow-hidden"><div className="h-full bg-indigo-500 w-[45%] rounded-full"></div></div>
                      </div>
                      <div>
                        <div className="text-[13px] font-medium flex justify-between text-slate-300 mb-2"><span>ETFs</span> <span className="font-bold text-purple-300">35%</span></div>
                        <div className="h-1.5 bg-[#1C1F2E] rounded-full overflow-hidden"><div className="h-full bg-purple-500 w-[35%] rounded-full"></div></div>
                      </div>
                      <div>
                        <div className="text-[13px] font-medium flex justify-between text-slate-300 mb-2"><span>Cash</span> <span className="font-bold text-pink-400">20%</span></div>
                        <div className="h-1.5 bg-[#1C1F2E] rounded-full overflow-hidden"><div className="h-full bg-pink-500 w-[20%] rounded-full"></div></div>
                      </div>
                   </div>
                </div>
              </div>
              
              <div className="px-6 pb-6 pt-2">
                 <button className="w-full py-4 rounded-[12px] bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-[15px] font-bold transition-all shadow-lg hover:shadow-purple-500/25">
                    Start Your Investment Journey
                 </button>
              </div>
            </div>
            
            {/* Decorative Glow */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-500/30 to-purple-500/30 rounded-[30px] blur-3xl -z-10 transition-opacity duration-500 group-hover:opacity-100 opacity-60"></div>
          </div>
        </div>
      </section>

      {/* Investment Products Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[250px]">
          
          {/* Stocks Card */}
          <Link href="/stocks" className="group col-span-1 lg:row-span-2 bg-white border border-slate-200 rounded-3xl p-8 hover:shadow-lg transition-all relative overflow-hidden flex flex-col items-center">
            <h3 className="text-lg font-semibold text-slate-900 mb-8 z-10 w-full text-center flex items-center justify-center gap-2">
              Stocks <span className="w-6 h-6 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-slate-50 transition-all"><ArrowRight size={12} className="-rotate-45" /></span>
            </h3>
            <div className="w-64 h-auto rounded-3xl bg-white border border-slate-100 shadow-xl p-4 transform group-hover:-translate-y-2 transition-transform duration-500">
               <div className="flex justify-between items-center mb-4">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center"><Zap size={16} className="text-indigo-600"/></div>
                  <div className="flex gap-2 text-slate-400"><TrendingUp size={16}/><CheckCircle2 size={16}/></div>
               </div>
               <div className="text-xs font-bold text-slate-500 mb-1">RELIANCE</div>
               <div className="text-2xl font-extrabold text-slate-900">₹2,987.50</div>
               <div className="text-xs font-bold text-emerald-500 mb-6">+34.50 (1.16%)</div>
               <div className="h-32 w-full flex items-end gap-1">
                 {[40, 30, 50, 45, 60, 55, 70, 65, 80, 85, 95].map((h, i) => (
                   <div key={i} className="flex-1 bg-emerald-400 rounded-t-sm" style={{height: `${h}%`}}></div>
                 ))}
               </div>
            </div>
          </Link>

          {/* ETFs Card */}
          <Link href="/stocks" className="group col-span-1 lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-8 hover:shadow-lg transition-all relative overflow-hidden flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">ETFs</h3>
            <p className="text-slate-500 font-medium mb-8">Gold, Silver, International & Index ETFs</p>
            <div className="flex gap-8 items-center justify-center transform group-hover:scale-105 transition-transform duration-500">
               <div className="w-20 h-20 rounded-2xl bg-amber-100 flex items-center justify-center border border-amber-200 shadow-sm rotate-[-5deg]"><div className="w-10 h-10 rounded-full bg-amber-400"></div></div>
               <div className="w-24 h-24 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 shadow-sm z-10"><div className="w-12 h-12 rounded-full bg-slate-400"></div></div>
               <div className="w-20 h-20 rounded-2xl bg-emerald-100 flex items-center justify-center border border-emerald-200 shadow-sm rotate-[5deg]"><div className="w-10 h-10 rounded-full bg-emerald-400"></div></div>
            </div>
          </Link>

          {/* IPOs Card */}
          <Link href="/stocks" className="group col-span-1 lg:row-span-2 bg-white border border-slate-200 rounded-3xl p-8 hover:shadow-lg transition-all relative overflow-hidden flex flex-col items-center">
            <h3 className="text-lg font-semibold text-slate-900 mb-8 z-10">IPOs</h3>
            <div className="w-56 h-auto rounded-3xl bg-white border border-slate-100 shadow-xl p-6 text-center transform group-hover:-translate-y-2 transition-transform duration-500">
               <div className="w-16 h-16 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-4"><Zap size={24} className="text-emerald-600"/></div>
               <div className="font-bold text-slate-900 mb-1">Aravalli Healthtech</div>
               <div className="text-xs font-medium text-slate-500 mb-6">100 Shares</div>
               <div className="py-2 w-full rounded-full border border-emerald-500 text-emerald-500 font-bold text-xs uppercase tracking-wider">Allotted</div>
            </div>
          </Link>

          {/* Bonds Card */}
          <Link href="/stocks" className="group col-span-1 bg-white border border-slate-200 rounded-3xl p-8 hover:shadow-lg transition-all relative overflow-hidden flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Bonds</h3>
            <p className="text-slate-500 font-medium">Earn fixed interest with regular payouts.</p>
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5 -z-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          </Link>
        </div>
      </section>

      {/* Dark Theme Trading Features */}
      <section className="bg-[#101318] py-24 text-white">
        {/* Trading Terminal Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-16 mb-32">
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-tight text-white">
              Track charts, positions, and trade in a customisable layout
            </h2>
            <Link href="/stocks" className="inline-flex items-center px-6 py-3 rounded-full bg-white text-slate-900 font-bold text-sm hover:bg-slate-200 transition-colors">
              Explore Terminal <ArrowRight className="ml-2" size={16}/>
            </Link>
          </div>
          <div className="flex-1 relative">
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
              <img src="/images/home/trading_terminal.png" alt="Trading Terminal" className="object-cover w-full h-full" />
            </div>
            {/* Glow */}
            <div className="absolute -inset-4 bg-emerald-500/20 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>

        {/* Commodities Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row-reverse items-center gap-16 mb-32">
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-tight text-white">
              Trade in real world assets like Crude Oil, Gold, Silver and more
            </h2>
            <Link href="/stocks" className="inline-flex items-center px-6 py-3 rounded-full bg-white text-slate-900 font-bold text-sm hover:bg-slate-200 transition-colors">
              Explore Commodities <ArrowRight className="ml-2" size={16}/>
            </Link>
          </div>
          <div className="flex-1 relative flex justify-center">
             <div className="w-[300px] aspect-[1/2] rounded-[2.5rem] overflow-hidden border-4 border-slate-800 shadow-2xl shadow-amber-500/10 relative">
               <img src="/images/home/commodities_mobile.png" alt="Commodities Mobile App" className="object-cover w-full h-full" />
             </div>
             <div className="absolute -inset-4 bg-amber-500/20 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>

        {/* Options Chain Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 leading-tight text-white">
              Analyse Chains, view payoffs, create baskets
            </h2>
            <Link href="/stocks" className="inline-flex items-center px-6 py-3 rounded-full bg-white text-slate-900 font-bold text-sm hover:bg-slate-200 transition-colors">
              Option Chain <ArrowRight className="ml-2" size={16}/>
            </Link>
          </div>
          <div className="flex-1 relative">
            <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
              <img src="/images/home/options_chain.png" alt="Options Chain" className="object-cover w-full h-full" />
            </div>
            <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1">
              <Logo className="h-8 w-auto mb-6 text-emerald-500" />
              <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed">
                Empowering millions to take charge of their financial future.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-4 uppercase tracking-wider">Platform</h4>
              <ul className="space-y-3 text-sm font-medium text-slate-500">
                <li><Link href="/stocks" className="hover:text-emerald-500 transition-colors">Market</Link></li>
                <li><Link href="/pricing" className="hover:text-emerald-500 transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-4 uppercase tracking-wider">Company</h4>
              <ul className="space-y-3 text-sm font-medium text-slate-500">
                <li><Link href="/about" className="hover:text-emerald-500 transition-colors">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-emerald-500 transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-4 uppercase tracking-wider">Legal</h4>
              <ul className="space-y-3 text-sm font-medium text-slate-500">
                <li><Link href="/privacy" className="hover:text-emerald-500 transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-emerald-500 transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-200 flex justify-center text-xs font-bold text-slate-400">
            <p>© 2026 StakeWise. All rights reserved.</p>
          </div>
        </div>
      </footer>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}} />
    </div>
  );
}
