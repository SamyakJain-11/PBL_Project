"use client";

import { Scroll, Home as HomeIcon, Settings, LogOut } from "lucide-react";
import DashboardCharts from "@/components/DashboardCharts";

export default function Dashboard() {
    return (
        <div className="min-h-screen bg-stone-50 font-serif flex">
            {/* Sidebar */}
            <aside className="w-64 bg-stone-900 text-stone-300 flex-col hidden md:flex">
                <div className="h-20 flex items-center px-8 border-b border-stone-800">
                    <Scroll className="w-6 h-6 text-stone-50 mr-3" />
                    <span className="text-xl font-bold text-white">ScriptAI</span>
                </div>
                <nav className="flex-1 p-6 space-y-2">
                    <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-stone-800 text-white rounded-lg transition-colors">
                        <HomeIcon className="w-5 h-5" />
                        Dashboard
                    </a>
                    <a href="/" className="flex items-center gap-3 px-4 py-3 hover:bg-stone-800 hover:text-white rounded-lg transition-colors">
                        <Settings className="w-5 h-5" />
                        Main Site
                    </a>
                </nav>
                <div className="p-6 border-t border-stone-800">
                    <button className="flex items-center gap-3 px-4 py-3 w-full hover:bg-stone-800 text-stone-400 hover:text-white rounded-lg transition-colors">
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <header className="h-20 bg-white border-b border-stone-200 flex items-center justify-between px-8 sticky top-0 z-40">
                    <h1 className="text-2xl font-bold text-stone-800">Analytics Overview</h1>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold border border-amber-200">
                            JD
                        </div>
                    </div>
                </header>

                <main className="p-8">
                    <DashboardCharts />
                </main>
            </div>
        </div>
    );
}
