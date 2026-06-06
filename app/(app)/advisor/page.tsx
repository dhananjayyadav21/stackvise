"use client";

import { useState, useRef, useEffect } from "react";
import { marked } from "marked";
import { Send, Bot, User, Sparkles, TrendingUp, ShieldAlert, Target, RefreshCw, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Message {
    id: string;
    role: "user" | "ai";
    content: string;
    timestamp: Date;
    widget?: "PORTFOLIO_REVIEW" | "RISK_ASSESSMENT" | "GOAL_ANALYSIS";
}

export default function AIAdvisorPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            role: "ai",
            content: "Hello! I am your StakeWise AI Wealth Advisor. I've analyzed your current portfolio and market conditions. How can I help you optimize your wealth today?",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
            timestamp: new Date()
        };
        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput("");
        setIsTyping(true);

        try {
            const res = await fetch("/api/ai/advisor/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: updatedMessages.map(m => ({
                        role: m.role,
                        content: m.content
                    }))
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to get response");

            const aiMsg: Message = {
                id: Date.now().toString(),
                role: "ai",
                content: data.reply,
                timestamp: new Date(),
                widget: input.toLowerCase().includes("risk") ? "RISK_ASSESSMENT" : "PORTFOLIO_REVIEW"
            };
            setMessages(prev => [...prev, aiMsg]);
        } catch (error: any) {
            const aiMsg: Message = {
                id: Date.now().toString(),
                role: "ai",
                content: `Error: ${error.message || "Failed to communicate with advisor."}`,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, aiMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="p-4 sm:p-4 lg:p-6 font-sans h-[calc(100vh-4rem)] flex flex-col">
            <div className="w-full mx-auto flex-1 flex flex-col gap-6">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end pb-4 border-b border-[var(--border-color)] flex-none">
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-3">
                            <Sparkles className="text-indigo-500" /> AI Wealth Advisor
                        </h1>
                        <p className="text-[var(--text-secondary)] text-xs mt-1">Institutional-grade portfolio intelligence & optimization.</p>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
                    
                    {/* Left: Chat Interface */}
                    <Card className="flex-1 flex flex-col bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm overflow-hidden h-full">
                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {messages.map(msg => (
                                <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-[var(--bg-sidebar)] border border-[var(--border-color)]' : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-500'}`}>
                                        {msg.role === 'user' ? <User size={18} /> : <Bot size={20} />}
                                    </div>
                                    <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[80%]`}>
                                        <div className={`px-5 py-3.5 rounded-xl text-xs font-medium leading-relaxed ${
                                            msg.role === 'user' 
                                                ? 'bg-[var(--text-primary)] text-[var(--bg-card)] rounded-tr-sm shadow-sm' 
                                                : 'bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-tl-sm shadow-sm'
                                        }`}>
                                            {msg.role === 'user' ? (
                                                msg.content
                                            ) : (
                                                <div 
                                                    className="prose prose-sm dark:prose-invert text-[var(--text-primary)]" 
                                                    dangerouslySetInnerHTML={{ __html: marked.parse(msg.content, { async: false }) as string }}
                                                />
                                            )}
                                        </div>
                                        <span className="text-[10px] font-bold text-[var(--text-secondary)] mt-2 uppercase tracking-wider">
                                            {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex gap-4 flex-row">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500">
                                        <Bot size={20} />
                                    </div>
                                    <div className="px-5 py-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-tl-sm flex gap-1.5 items-center">
                                        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        
                        {/* Input Area */}
                        <div className="p-4 bg-[var(--bg-primary)]/50 border-t border-[var(--border-color)]">
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                                    placeholder="Ask about your portfolio, risk, or market trends..." 
                                    className="flex-1 px-5 py-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] font-medium outline-none focus:border-indigo-500 transition-colors shadow-sm"
                                />
                                <Button onClick={handleSend} className="h-auto px-6 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/20">
                                    <Send size={18} />
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Right: AI Widgets & Insights */}
                    <div className="lg:w-[400px] flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
                        
                        {/* Quick Prompts */}
                        <div className="grid grid-cols-2 gap-3 flex-none">
                            <button onClick={() => setInput("Analyze my portfolio risk")} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-left hover:border-indigo-500/50 transition-colors group">
                                <ShieldAlert size={18} className="text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-bold text-[var(--text-primary)] block">Risk Assessment</span>
                            </button>
                            <button onClick={() => setInput("Optimize for retirement")} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-left hover:border-indigo-500/50 transition-colors group">
                                <Target size={18} className="text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-bold text-[var(--text-primary)] block">Goal Optimization</span>
                            </button>
                        </div>

                        {/* Interactive Widget: Portfolio Review */}
                        <Card className="bg-[var(--bg-card)] border-[var(--border-color)] shadow-sm flex-none">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
                                        <TrendingUp size={18} className="text-emerald-500" /> Portfolio Health
                                    </h3>
                                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-md">Excellent</span>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-[10px] mb-2">
                                            <span className="text-[var(--text-secondary)] font-bold uppercase tracking-wider">Diversification Score</span>
                                            <span className="font-extrabold text-[var(--text-primary)]">85/100</span>
                                        </div>
                                        <div className="h-2 w-full bg-[var(--border-color)] rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[10px] mb-2">
                                            <span className="text-[var(--text-secondary)] font-bold uppercase tracking-wider">Sharpe Ratio</span>
                                            <span className="font-extrabold text-[var(--text-primary)]">1.8</span>
                                        </div>
                                        <div className="h-2 w-full bg-[var(--border-color)] rounded-full overflow-hidden">
                                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: '70%' }}></div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Interactive Widget: AI Actionable Insights */}
                        <Card className="bg-indigo-500/5 border-indigo-500/20 shadow-sm flex-none">
                            <CardContent className="p-4">
                                <h3 className="font-bold text-indigo-500 flex items-center gap-2 mb-4">
                                    <Zap size={18} /> Actionable Insights
                                </h3>
                                <ul className="space-y-4">
                                    <li className="flex gap-3 items-start">
                                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                                        <p className="text-xs font-medium text-[var(--text-secondary)]">Your portfolio is heavily weighted (45%) in Technology. Consider adding Financials to reduce volatility.</p>
                                    </li>
                                    <li className="flex gap-3 items-start">
                                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                                        <p className="text-xs font-medium text-[var(--text-secondary)]">Your 'Retirement' goal is exactly on track. Increasing your monthly SIP by ₹500 could hit the target 1 year early.</p>
                                    </li>
                                </ul>
                                <Button className="w-full mt-6 bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--bg-primary)] font-bold shadow-sm">
                                    <RefreshCw size={14} className="mr-2" /> Auto-Rebalance Portfolio
                                </Button>
                            </CardContent>
                        </Card>

                    </div>
                </div>
            </div>
        </div>
    );
}
