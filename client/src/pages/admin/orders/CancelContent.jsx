import React, { useState, useEffect } from 'react'
import Table from '../../../components/table/Table';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";

function CancelContent() {
    const tableHeaders = ['เลขออเดอร์', 'โต๊ะที่', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = [
        ['abc125', '3', '14:07', 'ข้าย,ไก่ทอด', '30 THB', <div className='status no-select can'>ยกเลิก</div>,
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

export default CancelContent