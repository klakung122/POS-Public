const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    Title
} from 'chart.js';
import axios from 'axios';

ChartJS.register(ArcElement, Tooltip, Legend, Title, ChartDataLabels);

function PieChart({ dateRange }) {
    function generateColors(count) {
        const colors = [];
        for (let i = 0; i < count; i++) {
            // สี HSL วนรอบวงล้อสี
            colors.push(`hsl(${(i * 360) / count}, 70%, 55%)`);
        }
        return colors;
    }

    const [startDate, endDate] = dateRange || [null, null];

    const [chartData, setChartData] = useState({
        labels: [],
        datasets: [{
            data: [],
            backgroundColor: [],
            borderColor: [],
            borderWidth: 2
        }]
    });

    function toDateStr(date) {
        if (!date) return "";
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    useEffect(() => {
        if (!startDate || !endDate) return;
        const startStr = toDateStr(startDate);
        const endStr = toDateStr(endDate);

        axios.get(`${API_BASE}/api/bills/piechart`, {
            params: {
                start_date: startStr,
                end_date: endStr
            }
        })
            .then(res => {
                const rows = res.data;
                const labels = rows.map(r => r.label);
                const data = rows.map(r => Number(r.value));
                const backgroundColor = generateColors(labels.length);
                const borderColor = backgroundColor.map(c => c.replace('55%', '40%'));
                setChartData({
                    labels,
                    datasets: [{
                        data,
                        backgroundColor,
                        borderColor,
                        borderWidth: 2
                    }]
                });
            });
    }, [startDate, endDate]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    font: { size: 12 }, // ขนาดตัวอักษรเล็กลง
                    boxWidth: 14,       // ขนาดช่องสีเล็กลง
                    padding: 10         // ระยะห่างแต่ละรายการ
                }
            },
            datalabels: {
                color: "#213547",
                font: { weight: 'bold', size: 16 },
                formatter: (value, ctx) => {
                    const total = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                    const percent = total ? value / total * 100 : 0;
                    return percent > 5 ? percent.toFixed(1) + '%' : '';
                }
            },
            tooltip: {
                callbacks: {
                    label: ctx => {
                        const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                        const val = ctx.raw;
                        const percent = ((val / total) * 100).toFixed(1);
                        return `${ctx.label}: ${val.toLocaleString()} บาท (${percent}%)`;
                    }
                }
            }
        },
        cutout: '55%'
    };

    return (
        <div className='piechart-con'>
            <Pie data={chartData} options={options} plugins={[ChartDataLabels]} />
        </div>
    );
}

export default PieChart;