import '../../../styles/admin/Dashboard.css'
import React, { useState, useEffect } from 'react'
import axios from 'axios';
import Sidebar from '../../../components/sidebar/Sidebar'
import Table from '../../../components/table/Table'
import Analytic from '../../../components/analytic/Analytic'
import DropdownMenu from '../../../components/dropdown/DropdownMenu'
import Box from '../../../components/box/Box'
import SalesContent from './SalesContent'
import StockContent from './StockContent'
import TablesContent from './TablesContent'
import { FaMoneyBillTrendUp } from "react-icons/fa6";
import { GoAlertFill } from "react-icons/go";
import { MdTableBar } from "react-icons/md";
import { FaCircle, FaEye, FaSortUp } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";

function Dashboard() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('dashboard_activeComponent') || null;
    });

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
                        title="ยอดขายวันนี้"
                        label1="ยอดรวม: ฿2,540"
                        label2="↑ +12% จากเมื่อวาน"
                        icon="money"
                        onClick={() => handleBoxClick('sales')}
                        isActive={activeComponent === 'sales'}
                    />
                    <Box
                        title="สต๊อกที่ใกล้หมด"
                        label1="4 รายการ"
                        icon="alert"
                        onClick={() => handleBoxClick('stock')}
                        isActive={activeComponent === 'stock'}
                    />
                    <Box
                        title="จัดการโต๊ะ"
                        label1="6 โต๊ะว่าง"
                        label2="12 โต๊ะ"
                        icon="table"
                        onClick={() => handleBoxClick('tables')}
                        isActive={activeComponent === 'tables'}
                    />
                </div>

                {isMainPage && <MainPage />}

                {activeComponent === 'sales' && <SalesContent />}
                {activeComponent === 'stock' && <StockContent />}
                {activeComponent === 'tables' && <TablesContent />}
            </main>
        </>
    )
}

function MainPage() {
    const tableHeaders = ['เลขออเดอร์', 'โต๊ะที่', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = [
        ['abc123', '3', '14:05', 'ข้าย,ไก่ทอด', '30 THB', <div className='status no-select'>กำลังรอ</div>,
            <div className='btn-con'>
                <button className='btn-check'><FaEye /></button>
            </div>],
    ];

    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ออเดอร์</span>
                    <div className="btn-con">
                        <button className='btn-edit'><BsThreeDotsVertical /></button>
                        <button className='btn-full'><AiOutlineFullscreen /></button>
                    </div>
                </div>
                <Table headers={tableHeaders} data={tableData} />
            </div>
        </>
    )
}

export default Dashboard