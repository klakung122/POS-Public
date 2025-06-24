import '../../styles/admin/Analytic.css'
import React from 'react'
import Sidebar from '../../components/sidebar/Sidebar'
import Analytic from '../../components/analytic/Analytic'
import Table from '../../components/table/Table'
import { FaEye } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";


function AnalyticPage() {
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
                <span className='head'>Analytic</span>

                <Analytic />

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
            </main>
        </>
    )
}

export default AnalyticPage