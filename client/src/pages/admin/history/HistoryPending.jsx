const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/History.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Table from '../../../components/table/Table';
import DateSlide from '../../../components/functionslide/DateSlide';
import { FaEye } from "react-icons/fa";

function HistoryPending() {
    const tableHeaders = ['เลขใบเสร็จ', 'โต๊ะที่', 'เวลาเช็คบิล', 'ยอด', 'สถานะ', 'จัดการ'];
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderDate, setOrderDate] = useState('');

    useEffect(() => {
        setLoading(true);
        let url = `${API_BASE}/api/bills?status=pending`;
        if (orderDate.length === 6) {
            url += `&date=${orderDate}`;
        }
        axios.get(url)
            .then(res => setBills(Array.isArray(res.data) ? res.data : []))
            .catch(() => setBills([]))
            .finally(() => setLoading(false));
    }, [orderDate]);

    const sortedBills = [...bills].sort((a, b) => {
        // หาเลขหลัง 6 ตัวแรกหลัง prefix
        const aNum = parseInt(a.bill_name.slice(9), 10) || 0;
        const bNum = parseInt(b.bill_name.slice(9), 10) || 0;
        return bNum - aNum;
    });


    const handleViewBill = (billId) => {
        window.open(`/print-bill/${billId}`, '_blank');
    };

    const tableData = sortedBills.map(bill => [
        bill.bill_name,
        bill.table_name,
        bill.close_time || '-',
        `${Number(bill.total_price).toLocaleString()} THB`,
        <div className="status no-select">กำลังรอ</div>,
        <div className='btn-con'>
            <button className='btn-check' onClick={() => handleViewBill(bill.id)}>
                <FaEye />
            </button>
        </div>
    ]);

    return (
        <div className='con'>
            <div className="title-con">
                <span className='sub-head'>ใบเสร็จ</span>
                <div className="btn-con">
                    <DateSlide onDateChange={setOrderDate} />
                </div>
            </div>

            {loading ? (
                <div className="loading-message">
                    กำลังโหลดข้อมูล...
                </div>
            ) : bills.length === 0 ? (
                <div className="no-data-message">
                    ไม่มีข้อมูลใบเสร็จ
                </div>
            ) : (
                <Table headers={tableHeaders} data={tableData} />
            )}
        </div>
    )
}

export default HistoryPending