const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { socket } from '../../../socket.js';
import Table from '../../../components/table/Table';
import PopupOrder from './PopupOrder';
import SearchSlide from '../../../components/functionslide/SearchSlide';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";

function DoingContent() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderSearch, setOrderSearch] = useState('');

    const fetchOrders = React.useCallback(() => {
        setLoading(true);
        axios.get(`${API_BASE}/api/order/pending`)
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

    const filteredOrders = orders.filter(order => {
        if (orderSearch.length > 0) {
            // ถ้าไม่เจอเลขนี้ใน order_number ให้ return false
            return order.order_number.includes(orderSearch);
        }
        return true;
    });

    const tableHeaders = ['เลขออเดอร์', 'โต๊ะ', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = filteredOrders.map(order => [
        order.order_number,
        order.table_name,
        new Date(order.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        order.items.map(i => i.menu_name).join(','),
        order.total_price + ' THB',
        <div className='status no-select'>กำลังรอ</div>,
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

    const handleCompleteOrder = async (order_id) => {
        try {
            await axios.post(`${API_BASE}/api/order/complete`, { order_id });
            setPopupOrder(null);
            fetchOrders();      // <<<< reload ทันที
        } catch (err) {
            alert('เปลี่ยนสถานะไม่สำเร็จ');
        }
    }

    const handleCancelOrder = async (order_id) => {
        if (!window.confirm('คุณต้องการยกเลิกออเดอร์นี้ใช่หรือไม่?')) return;
        try {
            await axios.post(`${API_BASE}/api/order/cancel`, { order_id });
            setPopupOrder(null);
            fetchOrders();      // <<<< reload ทันที
        } catch (err) {
            alert('ยกเลิกออเดอร์ไม่สำเร็จ');
        }
    };

    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ออเดอร์</span>
                    <div className="btn-con">
                        <SearchSlide onSearchChange={setOrderSearch} />
                        <button className='btn-full'><AiOutlineFullscreen /></button>
                    </div>
                </div>
                {loading ? (
                    <div className="loading-message">
                        <span>กำลังโหลดข้อมูล...</span>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="no-data-message">
                        <span>
                            {orderSearch.length > 0
                                ? "ไม่พบข้อมูลตามที่ค้นหา"
                                : `ไม่มีข้อมูลออเดอร์`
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
                onComplete={handleCompleteOrder}
                onCancel={handleCancelOrder}
            />
        </>
    )
}

export default DoingContent