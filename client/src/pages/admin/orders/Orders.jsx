const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Orders.css'
import React, { useState, useEffect } from 'react'
import axios from 'axios';
import Sidebar from '../../../components/sidebar/Sidebar'
import Box from '../../../components/box/Box'
import DoingContent from './DoingContent'
import DoneContent from './DoneContent'
import CancelContent from './CancelContent'
import Table from '../../../components/table/Table'
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";

function Orders() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('orders_activeComponent') || 'all';
    });

    useEffect(() => {
        localStorage.setItem('orders_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <Sidebar />

            <main className='container'>
                <span className='head'>Orders</span>

                <div className='box-con no-select'>
                    <Box
                        className='box box-ms'
                        title="ทั้งหมด"
                        onClick={() => handleBoxClick('all')}
                        isActive={activeComponent === 'all'}
                    />
                    <Box
                        className='box box-ms'
                        title="กำลังทำ"
                        onClick={() => handleBoxClick('doing')}
                        isActive={activeComponent === 'doing'}
                    />
                    <Box
                        className='box box-ms'
                        title="สำเร็จ"
                        onClick={() => handleBoxClick('done')}
                        isActive={activeComponent === 'done'}
                    />
                    <Box
                        className='box box-ms'
                        title="ยกเลิก"
                        onClick={() => handleBoxClick('cancel')}
                        isActive={activeComponent === 'cancel'}
                    />
                </div>

                {activeComponent === 'all' && <MainPage />}
                {activeComponent === 'doing' && <DoingContent />}
                {activeComponent === 'done' && <DoneContent />}
                {activeComponent === 'cancel' && <CancelContent />}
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
        ['abc125', '3', '14:07', 'ข้าย,ไก่ทอด', '30 THB', <div className='status no-select fi'>สำเร็จ</div>,
            <div className='btn-con'>
                <button className='btn-check'><FaEye /></button>
            </div>],
        ['abc125', '3', '14:07', 'ข้าย,ไก่ทอด', '30 THB', <div className='status no-select can'>ยกเลิก</div>,
            <div className='btn-con'>
                <button className='btn-check'><FaEye /></button>
            </div>]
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
export default Orders