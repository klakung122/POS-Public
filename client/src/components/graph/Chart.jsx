const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function Chart({ dateRange }) {
    function toDateStr(date) {
        if (!date) return "";
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    // ตัดสินใจ group แบบไหน
    function dateOnly(d) {
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }

    function getGroupBy(startDate, endDate) {
        if (!startDate || !endDate) return "hour";
        const d1 = dateOnly(startDate);
        const d2 = dateOnly(endDate);
        const ms = d2 - d1;
        const days = ms / (1000 * 60 * 60 * 24);

        if (days === 0) return "hour";  // วันเดียวกัน
        if (days < 28) return "day";
        return "month";
    }

    // helper สร้าง array ทุกวันในช่วงที่เลือก
    function getAllDates(startDate, endDate) {
        const dates = [];
        let current = new Date(startDate);
        while (current <= endDate) {
            dates.push(new Date(current)); // push object
            current.setDate(current.getDate() + 1);
        }
        return dates;
    }

    const [data, setData] = useState([]);
    const [startDate, endDate] = dateRange || [null, null];
    const groupBy = getGroupBy(startDate, endDate);

    useEffect(() => {
        const [startDate, endDate] = dateRange || [null, null];
        if (!startDate || !endDate) return;

        const startStr = toDateStr(startDate);
        const endStr = toDateStr(endDate);
        const groupBy = getGroupBy(startDate, endDate);

        fetch(`${API_BASE}/api/bills/chart?start_date=${startStr}&end_date=${endStr}&group_by=${groupBy}`)
            .then(res => res.json())
            .then(result => {
                // ถ้า group by day
                if (groupBy === "day") {
                    const allDates = getAllDates(startDate, endDate);
                    // สร้าง object สำหรับ lookup ข้อมูลจริง
                    const dataMap = {};
                    result.forEach(row => { dataMap[row.label] = row.value });
                    // map ให้ครบทุกวันในช่วง
                    const filled = allDates.map(date => {
                        const label = toDateStr(date);
                        return {
                            label,
                            value: dataMap[label] || 0
                        };
                    });
                    setData(filled);
                } else {
                    setData(result.length ? result : [{ label: "ไม่มีข้อมูล", value: 0 }]);
                }
            });
    }, [dateRange]);

    // label display
    function getLabel(label, groupBy) {
        if (groupBy === "hour") return `${label}:00`;
        if (groupBy === "day") {
            const d = new Date(label);
            return `${d.getDate()}/${d.getMonth() + 1}`;
        }
        if (groupBy === "month") {
            const [y, m] = label.split("-");
            return `${m}/${y}`;
        }
        return label;
    }

    return (
        <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer width="100%" height={320}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                        dataKey="label"
                        tickFormatter={label => getLabel(label, groupBy)}
                        tick={{ fontSize: 14 }}
                    />
                    <YAxis
                        tick={{ fontSize: 14 }}
                        allowDecimals={false}
                        width={60}
                    />
                    <Tooltip formatter={val => `${Number(val).toLocaleString()} ฿`} />
                    <Line type="monotone" dataKey="value" stroke="#007bff" strokeWidth={3}
                        dot={{ r: 5, fill: "#fff", stroke: "#007bff", strokeWidth: 2 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export default Chart;