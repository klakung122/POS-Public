const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/History.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TableSort from '../../../components/table/TableSort';
import DateSlide from '../../../components/functionslide/DateSlide';
import SearchSlide from '../../../components/functionslide/SearchSlide';
import { FaEye } from "react-icons/fa";
import { toThaiTime } from '../../../utils/dateUtils';

function getTodayStr() {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear()).slice(-2);
    return `${day}${month}${year}`;
}

function HistoryPending() {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderDate, setOrderDate] = useState('');
    const [orderSearch, setOrderSearch] = useState('');
    const [sortBy, setSortBy] = useState(() => sessionStorage.getItem('sortBy') || 'bill_name');
    const [sortDir, setSortDir] = useState(() => sessionStorage.getItem('sortDir') || 'asc');

    const getTodayStr = () => {
        const d = new Date();
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear()).slice(-2);
        return `${day}${month}${year}`;
    };

    useEffect(() => {
        if (orderSearch.length <= 7) return;
        setLoading(true);
        axios.get(`${API_BASE}/api/bills?search=${orderSearch}&status=pending`)
            .then(res => setBills(Array.isArray(res.data) ? res.data : []))
            .catch(() => setBills([]))
            .finally(() => setLoading(false));
    }, [orderSearch]);

    useEffect(() => {
        setLoading(true);
        // ถ้าไม่มี orderDate ให้ default เป็นวันนี้ (หรือจะไม่โหลดเลยก็ได้)
        const date = orderDate.length === 6 ? orderDate : getTodayStr();
        let url = `${API_BASE}/api/bills?date=${date}&status=pending`;

        axios.get(url)
            .then(res => setBills(Array.isArray(res.data) ? res.data : []))
            .catch(() => setBills([]))
            .finally(() => setLoading(false));
    }, [orderDate]);

    const handleViewBill = (billId) => {
        window.open(`/print-bill/${billId}`, '_blank');
    };

    const columns = [
        { key: 'bill_name', label: 'เลขใบเสร็จ', sortable: true },
        { key: 'table_name', label: 'โต๊ะที่', sortable: false },
        { key: 'created_time', label: 'เวลาเปิดโต๊ะ', sortable: true },
        { key: 'close_time', label: 'เวลาเช็คบิล', sortable: true },
        { key: 'total_price', label: 'ยอด', sortable: true },
        { key: 'status', label: 'สถานะ', sortable: false },
        { key: 'action', label: 'จัดการ', sortable: false },
    ];

    const handleSort = (colKey) => {
        let newSortBy = sortBy;
        let newSortDir = sortDir;
        if (sortBy === colKey) {
            newSortDir = sortDir === 'asc' ? 'desc' : 'asc';
        } else {
            newSortBy = colKey;
            newSortDir = 'asc';
        }
        setSortBy(newSortBy);
        setSortDir(newSortDir);
        sessionStorage.setItem('sortBy', newSortBy);
        sessionStorage.setItem('sortDir', newSortDir);
    };

    const sortedBills = [...bills].sort((a, b) => {
        if (!sortBy) return 0;
        if (sortBy === 'total_price') {
            return sortDir === 'asc'
                ? a.total_price - b.total_price
                : b.total_price - a.total_price;
        }
        if (sortBy === 'created_time') {
            return sortDir === 'asc'
                ? new Date(a.created_at) - new Date(b.created_at)
                : new Date(b.created_at) - new Date(a.created_at);
        }
        if (sortBy === 'close_time') {
            return sortDir === 'asc'
                ? new Date(a.close_at) - new Date(b.close_at)
                : new Date(b.close_at) - new Date(a.close_at);
        }
        return sortDir === 'asc'
            ? String(a[sortBy]).localeCompare(String(b[sortBy]))
            : String(b[sortBy]).localeCompare(String(a[sortBy]));
    });

    const tableData = sortedBills
        .filter(bill => {
            // filter ด้วยวันที่
            if (orderDate.length === 6) {
                const billDate = bill.bill_name?.substring(3, 9);
                if (billDate !== orderDate) return false;
            }
            // filter ด้วยเลขบิล (เลขเท่านั้น)
            if (orderSearch.length > 0) {
                // เอาเฉพาะ bill ที่มีเลข orderSearch ใน bill_name
                if (!bill.bill_name.includes(orderSearch)) return false;
            }
            return true;
        })
        .map(bill => [
            bill.bill_name,
            bill.table_name,
            toThaiTime(bill.created_at, "HH:mm"),
            toThaiTime(bill.close_at, "HH:mm") || '-',
            `${Number(bill.total_price).toLocaleString()} THB`,
            <div className={`status no-select ${bill.status === 'completed' ? 'fi' : ''}`}>
                {bill.status === 'completed' ? 'สำเร็จ' : 'กำลังรอ'}
            </div>,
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
                    <SearchSlide onSearchChange={setOrderSearch} />
                    <DateSlide onDateChange={setOrderDate} />
                </div>
            </div>

            {loading ? (
                <div className="loading-message">
                    <span>กำลังโหลดข้อมูล...</span>
                </div>
            ) : tableData.length === 0 ? (
                <div className="no-data-message">
                    <span>
                        {orderSearch.length > 0
                            ? "ไม่พบข้อมูลตามที่ค้นหา"
                            : orderDate.length === 6
                                ? "ไม่มีข้อมูลใบเสร็จในวันนี้"
                                : "ไม่มีข้อมูลใบเสร็จ"
                        }
                    </span>
                </div>
            ) : (
                <TableSort
                    columns={columns}
                    data={tableData}
                    sortBy={sortBy}
                    sortDir={sortDir}
                    onSort={handleSort}
                />
            )}
        </div>
    )
}

export default HistoryPending