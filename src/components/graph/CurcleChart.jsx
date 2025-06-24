import React from 'react'
import { Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    Title
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, Title);

function CurcleChart() {
    const data = {
        labels: ['Red', 'Blue', 'Yellow', 'Green'], // ชื่อของแต่ละส่วนในวงกลม
        datasets: [
            {
                data: [300, 50, 100, 75], // ขนาดข้อมูลของแต่ละส่วน
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)', // สีแดง
                    'rgba(54, 162, 235, 0.2)', // สีน้ำเงิน
                    'rgba(255, 206, 86, 0.2)', // สีเหลือง
                    'rgba(75, 192, 192, 0.2)'  // สีเขียว
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)'
                ],
                borderWidth: 1, // ความหนาของขอบ
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            tooltip: {
                callbacks: {
                    label: (tooltipItem) => {
                        return tooltipItem.label + ': ' + tooltipItem.raw + ' units'; // ปรับข้อความที่แสดงใน tooltip
                    },
                },
            },
        },
    };

    return (
        <>
            <Pie data={data} options={options} />
        </>
    )
}

export default CurcleChart