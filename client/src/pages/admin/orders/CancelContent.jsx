const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import Table from '../../../components/table/Table';
import DateSlide from '../../../components/functionslide/DateSlide';
import SearchSlide from '../../../components/functionslide/SearchSlide';
import PopupOrder from './PopupOrder';
import axios from 'axios';
import { socket } from '../../../socket.js';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";

function CancelContent() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderDate, setOrderDate] = useState('');
    const [orderSearch, setOrderSearch] = useState('');

    function getOrderDateStr(order) {
        return order.order_number?.substring(3, 9);
    }

    const todayStr = (() => {
        const d = new Date();
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear()).slice(-2);
        return `${day}${month}${year}`;
    })();

    const filteredOrders = orders.filter(order => {
        // filter วันที่ก่อน
        if (orderDate.length === 6) {
            if (getOrderDateStr(order) !== orderDate) return false;
        } else if (getOrderDateStr(order) !== todayStr) {
            return false;
        }
        // filter เฉพาะเลขออเดอร์ (เลขเท่านั้น)
        if (orderSearch.length > 0) {
            // ถ้าไม่เจอเลขนี้ใน order_number ให้ return false
            return order.order_number.includes(orderSearch);
        }
        return true;
    });

    const fetchOrders = React.useCallback(() => {
        setLoading(true);
        axios.get(`${API_BASE}/api/order/cancelled`)
            .then(res => {
                setOrders(Array.isArray(res.data) ? res.data : []);
                setLoading(false);
            })
            .catch(() => {
                setOrders([]);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        fetchOrders();

        socket.on('orders:update', fetchOrders);

        return () => {
            socket.off('orders:update', fetchOrders);
        };
    }, [fetchOrders]);

    const sortedOrders = [...filteredOrders].sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
    });

    const tableHeaders = ['เลขออเดอร์', 'โต๊ะ', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = sortedOrders.map(order => [
        order.order_number,
        order.table_name,
        new Date(order.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        order.items.map(i => i.menu_name).join(','),
        order.total_price + ' THB',
        <div className='status can no-select'>ยกเลิก</div>,
        <div className='btn-con'>
            <button
                className='btn-check'
                onClick={() => setPopupOrder(order)}
            >
                <FaEye />
            </button>
        </div>
    ]);

    const [popupOrder, setPopupOrder] = useState(null);

    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ออเดอร์</span>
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
                                : `ไม่มีข้อมูลออเดอร์${orderDate ? " ในวันนี้" : ""}`
                            }
                        </span>
                    </div>
                ) : (
                    <Table headers={tableHeaders} data={tableData} />
                )}
            </div>

            <PopupOrder
                order={popupOrder}
                onClose={() => setPopupOrder(null)}
            />
        </>
    )
}

export default CancelContent