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
        <div className="space-y-8 animate-fade-in p-6 lg:p-10 max-w-[1600px] mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Admin Control Center</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">System health, liquidity, and compliance monitoring.</p>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                            <TrendingUp size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Platform Liquidity</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{formatCompact(stats.totalInventoryValue)}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                            <WalletIcon size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">User Deposits</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{formatCompact(stats.totalWalletBalance)}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
                            <Activity size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Active SIPs</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.activeSips}</h3>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
                            <ShieldAlert size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Pending KYC</p>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.pendingKYC}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                
                {/* Live Inventory Table (Spans 2 cols) */}
                <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
                    <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <h2 className="text-lg font-bold flex items-center gap-2"><Package size={18} className="text-emerald-500"/> Stock Inventory Management</h2>
                        <button className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg transition-colors">Export CSV</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-white dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800 uppercase text-xs">
                                <tr>
                                    <th className="px-6 py-4">Symbol</th>
                                    <th className="px-6 py-4">Price</th>
                                    <th className="px-6 py-4">Risk</th>
                                    <th className="px-6 py-4">Issued</th>
                                    <th className="px-6 py-4">Available</th>
                                    <th className="px-6 py-4">Ownership</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800 text-slate-700 dark:text-slate-300">
                                {stats.stocks.map((stock: any) => {
                                    const soldShares = stock.totalShares - stock.availableShares;
                                    const ownership = (soldShares / stock.totalShares) * 100;
                                    return (
                                        <tr key={stock._id} className="hover:bg-slate-800/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{stock.symbol}</td>
                                            <td className="px-6 py-4">{formatCurrency(stock.price)}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                                                    stock.risk === 'High' ? 'bg-red-500/10 text-red-500' :
                                                    stock.risk === 'Low' ? 'bg-emerald-500/10 text-emerald-500' :
                                                    'bg-amber-500/10 text-amber-500'
                                                }`}>
                                                    {stock.risk}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{formatCompact(stock.totalShares)}</td>
                                            <td className="px-6 py-4 font-medium text-emerald-400">{formatCompact(stock.availableShares)}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${ownership}%` }} />
                                                    </div>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">{ownership.toFixed(0)}%</span>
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
                <div className="space-y-8">
                    
                    {/* User Growth */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <Users size={18} className="text-blue-400" />
                            <h2 className="text-lg font-bold">User Base</h2>
                        </div>
                        <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">{stats.totalUsers}</div>
                        <p className="text-sm text-emerald-400 flex items-center gap-1 font-medium"><TrendingUp size={14}/> +12% this month</p>
                    </div>

                    {/* System Health */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <Activity size={18} className="text-indigo-400" />
                            <h2 className="text-lg font-bold">System Health</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-slate-500 dark:text-slate-400">Order Matching Engine</span>
                                    <span className="text-emerald-400">Operational</span>
                                </div>
                                <div className="h-1 w-full bg-slate-800 rounded-full"><div className="h-full bg-emerald-500 rounded-full w-full"></div></div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-slate-500 dark:text-slate-400">Razorpay Gateway</span>
                                    <span className="text-emerald-400">99.9% Uptime</span>
                                </div>
                                <div className="h-1 w-full bg-slate-800 rounded-full"><div className="h-full bg-emerald-500 rounded-full" style={{width: '99%'}}></div></div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-slate-500 dark:text-slate-400">Cron Jobs (SIPs)</span>
                                    <span className="text-amber-400">Last run: 45m ago</span>
                                </div>
                                <div className="h-1 w-full bg-slate-800 rounded-full"><div className="h-full bg-amber-500 rounded-full w-full"></div></div>
                            </div>
                        </div>
                    </div>

                    {/* Alerts */}
                    {stats.lowStockItems.length > 0 && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-6">
                            <div className="flex items-center gap-2 mb-2 text-red-500">
                                <AlertTriangle size={18} />
                                <h2 className="text-base font-bold">Critical Alerts</h2>
                            </div>
                            <p className="text-sm text-red-400/80 mb-3">The following stocks have less than 10% inventory remaining:</p>
                            <ul className="space-y-2">
                                {stats.lowStockItems.map((item: any) => (
                                    <li key={item._id} className="text-sm font-medium text-red-300 flex justify-between">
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
