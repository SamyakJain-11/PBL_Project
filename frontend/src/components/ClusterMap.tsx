"use client";

import React, { useEffect, useState } from 'react';
import {
    Chart as ChartJS,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend);

interface ClusterPoint {
    x: number;
    y: number;
    label: string;
    meaning: string;
    filename: string;
}

export default function ClusterMap() {
    const [points, setPoints] = useState<ClusterPoint[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get('http://localhost:8000/cluster-data');
                setPoints(response.data.points);
            } catch (error) {
                console.error("Failed to fetch cluster data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-stone-400" /></div>;
    if (points.length < 2) return <div className="text-center p-10 text-stone-400">Not enough data to visualize clusters.</div>;

    const data = {
        datasets: [
            {
                label: 'Ancient Scripts',
                data: points.map(p => ({ x: p.x, y: p.y, raw: p })),
                backgroundColor: 'rgba(217, 119, 6, 0.7)', // amber-600
                pointRadius: 6,
                pointHoverRadius: 10,
            },
        ],
    };

    const options = {
        scales: {
            x: { display: false },
            y: { display: false },
        },
        plugins: {
            tooltip: {
                callbacks: {
                    label: (context: any) => {
                        const raw = context.raw.raw as ClusterPoint;
                        return `${raw.label}: ${raw.meaning.substring(0, 30)}...`;
                    }
                }
            },
            legend: {
                display: false
            }
        },
        responsive: true,
        maintainAspectRatio: false,
    };

    return (
        <div className="w-full h-96 bg-white rounded-xl border border-stone-100 p-4 shadow-sm">
            <h3 className="text-lg font-bold text-stone-800 mb-4">Semantic Map</h3>
            <div className="h-80">
                <Scatter options={options} data={data} />
            </div>
        </div>
    );
}
