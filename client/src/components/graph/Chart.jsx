const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import axios from 'axios';

function Chart({ dateRange }) {
    function toDateStr(date) {
        if (!date) return "";
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function toDateTimeStr(date) {
        if (!date) return "";
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const h = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        const s = String(date.getSeconds()).padStart(2, '0');
        return `${y}-${m}-${d} ${h}:${min}:${s}`;
    }
    // หา end of month + เวลา 23:59:59
    function toEndOfMonth(date) {
        if (!date) return null;
        return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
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

    // helper สร้าง array ทุกเดือนในช่วงที่เลือก
    function getAllMonths(startDate, endDate) {
        const months = [];
        let current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
        const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
        while (current <= end) {
            const y = current.getFullYear();
            const m = String(current.getMonth() + 1).padStart(2, '0');
            months.push(`${y}-${m}`);
            // ขยับไปเดือนถัดไป
            current.setMonth(current.getMonth() + 1);
        }
        return months;
    }

    const [data, setData] = useState([]);
    const [startDate, endDate] = dateRange || [null, null];
    const groupBy = getGroupBy(startDate, endDate);

    useEffect(() => {
        const [startDate, endDate] = dateRange || [null, null];
        if (!startDate || !endDate) return;

        const startStr = toDateStr(startDate);
        const endStr = toDateTimeStr(toEndOfMonth(endDate));
        const groupBy = getGroupBy(startDate, endDate);

        axios.get(`${API_BASE}/api/bills/chart`, {
            params: {
                start_date: startStr,
                end_date: endStr,
                group_by: groupBy
            }
        })
            .then(res => {
                const result = res.data;
                if (groupBy === "day") {
                    const allDates = getAllDates(startDate, endDate);
                    const dataMap = {};
                    result.forEach(row => { dataMap[row.label] = row.value });
                    const filled = allDates.map(date => {
                        const label = toDateStr(date);
                        return {
                            label,
                            value: dataMap[label] || 0
                        };
                    });
                    setData(filled);
                } else if (groupBy === "month") {
                    const allMonths = getAllMonths(startDate, endDate);
                    const dataMap = {};
                    result.forEach(row => { dataMap[row.label] = row.value });
                    const filled = allMonths.map(month => ({
                        label: month,
                        value: dataMap[month] || 0
                    }));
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
            return isNaN(d) ? label : `${d.getDate()}/${d.getMonth() + 1}`;
        }
        if (groupBy === "month") {
            // เช็คว่า label เป็น string และมี '-'
            if (typeof label === 'string' && label.includes('-')) {
                const [y, m] = label.split("-");
                return `${m}/${y}`;
            }
            return label || ''; // ถ้า label เพี้ยน ให้โชว์ดิบๆ
        }
        return label || '';
    }

    function GradientDefs() {
        return (
            <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#007bff" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#b2d1ff" stopOpacity={0.15} />
                </linearGradient>
            </defs>
        );
    }

    function CustomTooltip({ active, payload, label }) {
        if (!active || !payload?.length) return null;
        return (
            <div style={{
                background: "#fff", boxShadow: "0 4px 20px #0002", borderRadius: 8, padding: "12px 16px",
                minWidth: 120, fontSize: 16, border: "1px solid #eee"
            }}>
                <div style={{ color: "#007bff", fontWeight: 600, marginBottom: 6 }}>
                    {label}
                </div>
                <div style={{ fontSize: 18 }}>
                    {Number(payload[0].value).toLocaleString()} <b>฿</b>
                </div>
            </div>
        );
    }

    return (
        <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer width="100%" height={320}>
                <LineChart data={data}>
                    <GradientDefs />
                    <CartesianGrid strokeDasharray="4 4" stroke="#cfd8dc" />
                    <XAxis
                        dataKey="label"
                        tickFormatter={label => getLabel(label, groupBy)}
                        tick={{ fontSize: 15, fill: "#333" }}
                        axisLine={false}
                        tickLine={false}
                        height={38}
                    />
                    <YAxis
                        tick={{ fontSize: 15, fill: "#333" }}
                        allowDecimals={false}
                        width={60}
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#007bff"
                        strokeWidth={3}
                        dot={{
                            r: 5, fill: "#fff", stroke: "#007bff",
                            strokeWidth: 2,
                            filter: "drop-shadow(0 2px 6px #007bff22)"
                        }}
                        activeDot={{
                            r: 7, fill: "#007bff", stroke: "#fff",
                            strokeWidth: 3,
                            filter: "drop-shadow(0 0 8px #007bff33)"
                        }}
                        animationDuration={800}
                        isAnimationActive={true}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export default Chart;