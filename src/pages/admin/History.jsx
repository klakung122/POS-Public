import '../../styles/admin/History.css'
import React, { useState, useEffect } from 'react'
import Sidebar from '../../components/sidebar/Sidebar'
import Table from '../../components/table/Table';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";

function History() {
    const tableHeaders = ['เลขใบเสร็จ', 'โต๊ะที่', 'เวลาเช็คบิล', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = [
        ['abc123', '3', '14:05', '30 THB', <div className='status fi no-select'>สำเร็จ</div>,
            <div className='btn-con'>
                <button className='btn-check'><FaEye /></button>
            </div>],
    ];

    return (
        <>
            <Sidebar />

            <main className='container'>
                <span className='head'>History</span>

                <div className='con'>
                    <div className="title-con">
                        <span className='sub-head'>ใบเสร็จ</span>
                        <div className="btn-con">
                            <button className='btn-edit'><BsThreeDotsVertical /></button>
                            <button className='btn-full'><AiOutlineFullscreen /></button>
                        </div>
                    </div>
                    <Table headers={tableHeaders} data={tableData} />
                </div>
            </main>
        </>
    )
}

export default History