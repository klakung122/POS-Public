import React from 'react'
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

function LineChart() {
    const data = {
        labels: ['January', 'February', 'March', 'April', 'May'], // เดือน
        datasets: [
            {
                label: 'My First Dataset',
                data: [65, 59, 80, 81, 56], // ค่า y ของกราฟ
                borderColor: 'rgba(75, 192, 192, 1)', // สีเส้น
                backgroundColor: 'rgba(75, 192, 192, 0.2)', // สีพื้นหลัง
                borderWidth: 2, // ความหนาของเส้น
                pointRadius: 1, // ขนาดของจุด
            },
        ],
    };

    // กำหนดตัวเลือกเพิ่มเติม
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            tooltip: {
                mode: 'index',
                intersect: false,
            },
        },
        scales: {
            x: {
                ticks: {
                    autoSkip: true,
                    maxTicksLimit: 5,
                },
            },
        },
    };

    return (
        <>
            <Line data={data} options={options} />
        </>
    )
}

export default LineChart