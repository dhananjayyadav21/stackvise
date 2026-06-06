import { connectDB } from "@/lib/db";
import Stock from "@/lib/models/Stock";
import User from "@/lib/models/User";
import Wallet from "@/lib/models/Wallet";
import SIP from "@/lib/models/SIP";
import { formatCompact, formatCurrency } from "@/lib/utils";
import { Package, Users, TrendingUp, AlertTriangle, Activity, ShieldAlert, Wallet as WalletIcon } from "lucide-react";

async function getAdminStats() {
    await connectDB();
    const totalStocks = await Stock.countDocuments();
    const totalUsers = await User.countDocuments({ role: "user" });
    
    // KYC and Security
    const pendingKYC = await User.countDocuments({ kycStatus: "PENDING" });
    
    // Wallets
    const wallets = await Wallet.find();
    const totalWalletBalance = wallets.reduce((acc, w) => acc + w.balance, 0);

    // SIPs
    const activeSips = await SIP.countDocuments({ status: "ACTIVE" });

    // Calculate Inventory Value & Health
    const stocks = await Stock.find().select("price totalShares availableShares name symbol sector risk");

    let totalInventoryValue = 0; // Value of available shares
    let totalMarketCap = 0; // Value of all shares
    const lowStockItems = [];

    for (const s of stocks) {
        totalInventoryValue += s.availableShares * s.price;
        totalMarketCap += s.totalShares * s.price;

        if (s.availableShares < s.totalShares * 0.1) {
            lowStockItems.push(s);
        }
    }

    return {
        totalStocks,
        totalUsers,
        totalInventoryValue,
        totalMarketCap,
        lowStockItems,
        pendingKYC,
        totalWalletBalance,
        activeSips,
        stocks
    };
}

export default async function AdminDashboard() {
    const stats = await getAdminStats();

    return (
        <div className="space-y-6 animate-fade-in max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Admin Control Center</h1>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">System health, liquidity, and compliance monitoring.</p>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-lg">
                            <TrendingUp size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">Platform Liquidity</p>
                            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{formatCompact(stats.totalInventoryValue)}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
                            <WalletIcon size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">User Deposits</p>
                            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{formatCompact(stats.totalWalletBalance)}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
                            <Activity size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">Active SIPs</p>
                            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{stats.activeSips}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-lg">
                            <ShieldAlert size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] text-[var(--text-secondary)] font-bold uppercase tracking-wider">Pending KYC</p>
                            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{stats.pendingKYC}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* Live Inventory Table (Spans 2 cols) */}
                <div className="xl:col-span-2 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center">
                        <h2 className="text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]"><Package size={16} className="text-emerald-500"/> Stock Inventory Management</h2>
                        <button className="text-[9px] font-bold uppercase tracking-wider bg-[var(--bg-sidebar)] hover:bg-[var(--bg-primary)] text-[var(--text-primary)] px-3 py-1.5 rounded-md transition-colors border border-[var(--border-color)]">Export CSV</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)] font-bold border-b border-[var(--border-color)] uppercase text-[9px] tracking-wider">
                                <tr>
                                    <th className="px-4 py-3">Symbol</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3">Risk</th>
                                    <th className="px-4 py-3">Issued</th>
                                    <th className="px-4 py-3">Available</th>
                                    <th className="px-4 py-3">Ownership</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-primary)]">
                                {stats.stocks.map((stock: any) => {
                                    const soldShares = stock.totalShares - stock.availableShares;
                                    const ownership = (soldShares / stock.totalShares) * 100;
                                    return (
                                        <tr key={stock._id} className="hover:bg-[var(--bg-primary)]/50 transition-colors">
                                            <td className="px-4 py-3 font-extrabold">{stock.symbol}</td>
                                            <td className="px-4 py-3 font-medium tabular-nums">{formatCurrency(stock.price)}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                                    stock.risk === 'High' ? 'bg-red-500/10 text-red-500' :
                                                    stock.risk === 'Low' ? 'bg-emerald-500/10 text-emerald-500' :
                                                    'bg-amber-500/10 text-amber-500'
                                                }`}>
                                                    {stock.risk}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-medium tabular-nums">{formatCompact(stock.totalShares)}</td>
                                            <td className="px-4 py-3 font-extrabold text-emerald-400 tabular-nums">{formatCompact(stock.availableShares)}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-1.5 rounded-full bg-[var(--bg-sidebar)] overflow-hidden">
                                                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${ownership}%` }} />
                                                    </div>
                                                    <span className="text-[9px] font-bold text-[var(--text-secondary)] tabular-nums">{ownership.toFixed(0)}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Side Widgets */}
                <div className="space-y-6">
                    
                    {/* User Growth */}
                    <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <Users size={16} className="text-blue-400" />
                            <h2 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">User Base</h2>
                        </div>
                        <div className="text-xl font-extrabold text-[var(--text-primary)] mb-1.5 tabular-nums">{stats.totalUsers}</div>
                        <p className="text-[9px] font-bold text-emerald-400 flex items-center gap-1"><TrendingUp size={10}/> +12% this month</p>
                    </div>

                    {/* System Health */}
                    <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <Activity size={16} className="text-indigo-400" />
                            <h2 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">System Health</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mb-1.5">
                                    <span className="text-[var(--text-secondary)]">Order Matching Engine</span>
                                    <span className="text-emerald-400">Operational</span>
                                </div>
                                <div className="h-1 w-full bg-[var(--bg-sidebar)] rounded-full"><div className="h-full bg-emerald-500 rounded-full w-full"></div></div>
                            </div>
                            <div>
                                <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mb-1.5">
                                    <span className="text-[var(--text-secondary)]">Razorpay Gateway</span>
                                    <span className="text-emerald-400">99.9% Uptime</span>
                                </div>
                                <div className="h-1 w-full bg-[var(--bg-sidebar)] rounded-full"><div className="h-full bg-emerald-500 rounded-full" style={{width: '99%'}}></div></div>
                            </div>
                            <div>
                                <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mb-1.5">
                                    <span className="text-[var(--text-secondary)]">Cron Jobs (SIPs)</span>
                                    <span className="text-amber-400">Last run: 45m ago</span>
                                </div>
                                <div className="h-1 w-full bg-[var(--bg-sidebar)] rounded-full"><div className="h-full bg-amber-500 rounded-full w-full"></div></div>
                            </div>
                        </div>
                    </div>

                    {/* Alerts */}
                    {stats.lowStockItems.length > 0 && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2 text-red-500">
                                <AlertTriangle size={14} />
                                <h2 className="text-[10px] font-bold uppercase tracking-wider">Critical Alerts</h2>
                            </div>
                            <p className="text-[9px] font-bold text-red-400/80 mb-3">The following stocks have &lt; 10% inventory:</p>
                            <ul className="space-y-1.5">
                                {stats.lowStockItems.map((item: any) => (
                                    <li key={item._id} className="text-[10px] font-bold text-red-300 flex justify-between tabular-nums">
                                        <span>{item.symbol}</span>
                                        <span>{formatCompact(item.availableShares)} left</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
