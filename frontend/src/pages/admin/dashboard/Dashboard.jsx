const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Dashboard.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Analytic from '../../../components/analytic/Analytic';
import DragScroll from '../../../components/DragScroll';
import Box from '../../../components/box/Box';
import SalesContent from './SalesContent';
import StockContent from './StockContent';
import TablesContent from './TablesContent';
import PopupOrder from '../orders/PopupOrder';
import DoingContent from '../orders/DoingContent';
import { FaMoneyBillTrendUp } from "react-icons/fa6";
import { GoAlertFill } from "react-icons/go";
import { MdTableBar } from "react-icons/md";
import { FaCircle, FaAngleLeft, FaEye, FaSortUp } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import Notification from './Notification';
import { socket } from '../../../socket.js';

function Dashboard() {
    const [activeComponent, setActiveComponent] = useState(() => {
        try {
            return sessionStorage.getItem('dashboard_activeComponent') || null;
        } catch {
            return null;
        }
    });

    const [tableStats, setTableStats] = useState({ available: 0, total: 0 });
    const [menuStats, setMenuStats] = useState({ total: 0 });
    const [stat, setStat] = useState({});
    const [todayTotal, setTodayTotal] = useState(0);
    const [yesterdayTotal, setYesterdayTotal] = useState(0);
    const [percent, setPercent] = useState(null);
    const alertActive = (stat['เรียกพนักงาน'] || 0) > 0 || (stat['ขอเช็คบิล'] || 0) > 0;

    const fetchStat = async () => {
        const res = await axios.get(`${API_BASE}/api/notifications/stat`);
        setStat(res.data);
    };

    const fetchTableStats = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/tables/stats`);
            setTableStats(res.data);
        } catch {
            setTableStats({ available: 0, total: 0 });
        }
    };

    // เพิ่มฟังก์ชันนี้
    const fetchMenuStats = async () => {
        try {
            // หลังบ้านแก้ให้ /api/menus/stats นับ is_active = 0 อยู่แล้ว
            const res = await axios.get(`${API_BASE}/api/menus/stats`);
            setMenuStats(res.data || { total: 0 });
        } catch {
            setMenuStats({ total: 0 });
        }
    };

    const fetchBillsSummary = () => {
        axios.get(`${API_BASE}/api/bills/summary/today`)
            .then(res => {
                setTodayTotal(res.data.today_total || 0);
                setYesterdayTotal(res.data.yesterday_total || 0);
            })
            .catch(() => {
                setTodayTotal(0);
                setYesterdayTotal(0);
            });
    };

    useEffect(() => {
        fetchTableStats();

        // โหลด bills summary
        fetchBillsSummary();

        fetchStat();
        fetchMenuStats();

        socket.on("tables:stat", fetchTableStats);
        socket.on("notification:changed", fetchStat);
        socket.on("menus:changed", fetchMenuStats);
        socket.on("bills:summary", fetchBillsSummary);

        return () => {
            socket.off("tables:stat", fetchTableStats);
            socket.off("notification:changed", fetchStat);
            socket.off("bills:summary", fetchBillsSummary);
            socket.off("menus:changed", fetchMenuStats);
        };
    }, []);

    useEffect(() => {
        if (yesterdayTotal > 0) {
            const p = ((todayTotal - yesterdayTotal) / yesterdayTotal) * 100;
            setPercent(Number(p.toFixed(2))); // เก็บเป็น number
        } else {
            setPercent(null);
        }
    }, [todayTotal, yesterdayTotal]);

    const formatMoney = n =>
        (+n).toLocaleString('en-US', { minimumFractionDigits: 2 }) + '฿';

    const isMainPage = activeComponent === null;

    useEffect(() => {
        try {
            sessionStorage.setItem('dashboard_activeComponent', activeComponent || '');
        } catch { }
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent((prevComponent) =>
            prevComponent === component ? null : component
        );
    };

    return (
        <>
            <main className='container'>
                <span className='head'>Dashboard</span>
                <DragScroll className="drag-scroll-parent">
                    <div className='box-row no-select'>
                        <Box
                            title="จัดการโต๊ะ"
                            label1={`${tableStats.available} : โต๊ะว่าง`}
                            label2={`${tableStats.total} : โต๊ะ`}
                            icon="table"
                            onClick={() => handleBoxClick('tables')}
                            isActive={activeComponent === 'tables'}
                        />
                        {((stat['เรียกพนักงาน'] || 0) > 0 || (stat['ขอเช็คบิล'] || 0) > 0) && (
                            <Box
                                title="แจ้งเตือน"
                                label1={`เรียกพนักงาน : ${stat['เรียกพนักงาน'] || 0}`}
                                label2={`เช็คบิล : ${stat['ขอเช็คบิล'] || 0}`}
                                icon="noti"
                                classNameIcon={'alert'}
                                onClick={() => handleBoxClick('noti')}
                                isActive={activeComponent === 'noti'}
                            />
                        )}
                        <Box
                            title="จัดการสต๊อก"
                            label1={`${menuStats.total} : เมนูปิดใช้งาน`}
                            icon="alert"
                            onClick={() => handleBoxClick('stock')}
                            isActive={activeComponent === 'stock'}
                        />
                        <Box
                            title="ยอดขายวันนี้"
                            label1={`ยอดรวม : ${formatMoney(todayTotal)}`}
                            label2={
                                percent !== null
                                    ? (percent >= 0
                                        ? `↑ +${percent.toFixed(2)}% จากเมื่อวาน`
                                        : `↓ ${Math.abs(percent).toFixed(2)}% จากเมื่อวาน`)
                                    : '-'
                            }
                            icon="money"
                            onClick={() => handleBoxClick('sales')}
                            isActive={activeComponent === 'sales'}
                        />
                    </div>
                </DragScroll>

                {isMainPage && <MainPage />}

                {activeComponent === 'noti' && <Notification />}
                {activeComponent === 'sales' && <SalesContent />}
                {activeComponent === 'stock' && <StockContent />}
                {activeComponent === 'tables' && <TablesContent />}
            </main>
        </>
    )
}

function MainPage() {
    return (
        <>
            <DoingContent />
        </>
    )
}

export default Dashboard