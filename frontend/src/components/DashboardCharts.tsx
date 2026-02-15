"use client";

import React, { useEffect, useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    LineElement,
    PointElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import axios from 'axios';
import { Loader2, TrendingUp, Activity, Database, Award } from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    LineElement,
    PointElement
);

interface DashboardStats {
    total_symbols: number;
    active_users: number;
    accuracy: number;
    most_frequent_symbol: string;
    symbol_distribution: Record<string, number>;
    weekly_activity: number[];
}

export default function DashboardCharts() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get('http://localhost:8000/stats');
                setStats(response.data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center p-20">
                <Loader2 className="w-10 h-10 animate-spin text-amber-600" />
            </div>
        );
    }

    if (!stats) return <div className="text-center p-10">Failed to load statistics.</div>;

    // Prepare data for Bar Chart (Symbol Distribution)
    const labels = Object.keys(stats.symbol_distribution);
    const dataValues = Object.values(stats.symbol_distribution);

    const barData = {
        labels,
        datasets: [
            {
                label: 'Count of Symbols',
                data: dataValues,
                backgroundColor: 'rgba(217, 119, 6, 0.6)', // amber-600
                borderColor: 'rgba(217, 119, 6, 1)',
                borderWidth: 1,
            },
        ],
    };

    const lineData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Queries Processed',
                data: stats.weekly_activity,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                tension: 0.3
            }
        ]
    };

    return (
        <div className="space-y-8">
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-stone-500 text-sm font-medium">Total Symbols Indexed</h3>
                        <Database className="w-5 h-5 text-amber-600" />
                    </div>
                    <p className="text-3xl font-bold text-stone-900">{stats.total_symbols}</p>
                    <span className="text-green-600 text-xs font-medium flex items-center mt-2">
                        <TrendingUp className="w-3 h-3 mr-1" /> +12% from last week
                    </span>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-stone-500 text-sm font-medium">Model Accuracy</h3>
                        <Award className="w-5 h-5 text-purple-600" />
                    </div>
                    <p className="text-3xl font-bold text-stone-900">{stats.accuracy}%</p>
                    <span className="text-stone-400 text-xs mt-2 block">On validation set</span>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-stone-500 text-sm font-medium">Most Frequent</h3>
                        <Activity className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold text-stone-900 truncate" title={stats.most_frequent_symbol}>
                        {stats.most_frequent_symbol}
                    </p>
                    <span className="text-stone-400 text-xs mt-2 block">Dominant pattern</span>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-stone-500 text-sm font-medium">Active Researchers</h3>
                        <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <p className="text-3xl font-bold text-stone-900">{stats.active_users}</p>
                    <span className="text-stone-400 text-xs mt-2 block">Currently online</span>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100 h-80">
                    <h3 className="text-lg font-bold text-stone-800 mb-6">Symbol Distribution</h3>
                    <div className="h-64 flex justify-center">
                        <Bar data={barData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-100 h-80">
                    <h3 className="text-lg font-bold text-stone-800 mb-6">Weekly Activity</h3>
                    <div className="h-64 flex justify-center">
                        <Line data={lineData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
