"use client";

import { ResponsiveContainer, AreaChart, XAxis, YAxis, Tooltip, Area } from "recharts";
import { formatPrice } from "@/lib/utils";

interface ChartDataPoint {
    date: string;
    value: number;
}

interface PortfolioChartProps {
    data: ChartDataPoint[];
    isPositive?: boolean;
}

export function PortfolioChart({ data, isPositive = true }: PortfolioChartProps) {
    const strokeColor = isPositive ? "#10b981" : "#ef4444";
    
    return (
        <div className="h-[300px] sm:h-[400px] w-full mt-8">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis
                        dataKey="date"
                        tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={30}
                    />
                    <YAxis
                        tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `$${v}`}
                        width={60}
                    />
                    <Tooltip
                        contentStyle={{
                            background: "#0f172a",
                            border: "1px solid #1e293b",
                            borderRadius: 12,
                            color: "#f1f5f9",
                        }}
                        formatter={(value: unknown) => [formatPrice(Number(value)), "Value"]}
                        labelStyle={{ color: "#94a3b8", marginBottom: 4 }}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke={strokeColor}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorValue)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
