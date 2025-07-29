const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Dashboard.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../../components/sidebar/Sidebar';
import Table from '../../../components/table/Table';
import Analytic from '../../../components/analytic/Analytic';
import DropdownMenu from '../../../components/dropdown/DropdownMenu';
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

function Dashboard() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('dashboard_activeComponent') || null;
    });

    const [tableStats, setTableStats] = useState({ available: 0, total: 0 });
    const [menuStats, setMenuStats] = useState({ total: 0 });
    const [todayTotal, setTodayTotal] = useState(0);
    const [yesterdayTotal, setYesterdayTotal] = useState(0);
    const [percent, setPercent] = useState(null);

    useEffect(() => {
        // โหลด table stats
        axios.get(`${API_BASE}/api/tables/stats`)
            .then(res => setTableStats(res.data))
            .catch(() => setTableStats({ available: 0, total: 0 }));

        // โหลด menu stats
        axios.get(`${API_BASE}/api/menus/stats`)
            .then(res => setMenuStats(res.data))
            .catch(() => setMenuStats({ total: 0 }));

        // โหลด bills summary
        axios.get(`${API_BASE}/api/bills/summary/today`)
            .then(res => {
                setTodayTotal(res.data.today_total || 0);
                setYesterdayTotal(res.data.yesterday_total || 0);
            });
    }, []);

    useEffect(() => {
        if (yesterdayTotal > 0) {
            setPercent(
                ((todayTotal - yesterdayTotal) / yesterdayTotal * 100).toFixed(2)
            );
        } else {
            setPercent(null);
        }
    }, [todayTotal, yesterdayTotal]);

    const formatMoney = n =>
        (+n).toLocaleString('en-US', { minimumFractionDigits: 2 }) + '฿';

    const isMainPage = activeComponent === null;

    useEffect(() => {
        localStorage.setItem('dashboard_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent((prevComponent) =>
            prevComponent === component ? null : component
        );
    };

    return (
        <>
            <Sidebar />

            <main className='container'>
                <span className='head'>Dashboard</span>

                <div className='box-con no-select'>
                    <Box
                        title="จัดการโต๊ะ"
                        label1={`${tableStats.available} : โต๊ะว่าง`}
                        label2={`${tableStats.total} : โต๊ะ`}
                        icon="table"
                        onClick={() => handleBoxClick('tables')}
                        isActive={activeComponent === 'tables'}
                    />
                    <Box
                        title="จัดการโต๊ะ"
                        label1={`เรียกพนักงาน : 1`}
                        label2={'เช็คบิล : 1'}
                        icon="noti"
                        classNameIcon={'alert'}
                        onClick={() => handleBoxClick('noti')}
                        isActive={activeComponent === 'noti'}
                    />
                    <Box
                        title="จัดการสต๊อก"
                        label1={`${menuStats.total} : รายการ`}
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
                                    ? `↑ +${percent}% จากเมื่อวาน`
                                    : `↓ ${Math.abs(percent)}% จากเมื่อวาน`)
                                : '-'
                        }
                        icon="money"
                        onClick={() => handleBoxClick('sales')}
                        isActive={activeComponent === 'sales'}
                    />
                </div>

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