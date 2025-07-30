const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { socket } from '../../../socket.js';
import Table from '../../../components/table/Table';
import PopupOrder from './PopupOrder';
import SearchSlide from '../../../components/functionslide/SearchSlide';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';

function DoingContent() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderDate, setOrderDate] = useState('');
    const [orderSearch, setOrderSearch] = useState('');
    const [orderStatus, setOrderStatus] = useState('pending');
    const navigate = useNavigate();

    const handleNavigate = (path) => {
        navigate(path);
    };

    const todayStr = (() => {
        const d = new Date();
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear()).slice(-2);
        return `${day}${month}${year}`;
    })();

    const fetchOrders = React.useCallback(() => {
        setLoading(true);
        // ส่ง query param ไปตามที่ user กำลังเลือก
        const params = [];
        // เลือกวันอะไร ถ้าไม่เลือก ให้ default เป็นวันนี้
        const dateQuery = orderDate.length === 6 ? orderDate : todayStr;
        if (dateQuery) params.push(`date=${dateQuery}`);
        if (orderSearch.length > 0) params.push(`search=${orderSearch}`);
        if (orderStatus) params.push(`status=${orderStatus}`);
        const url = `${API_BASE}/api/order?${params.join('&')}`;

        axios.get(url)
            .then(res => {
                setOrders(Array.isArray(res.data) ? res.data : []);
                setLoading(false);
            })
            .catch(() => {
                setOrders([]);
                setLoading(false);
            });
    }, [orderDate, orderSearch, todayStr]);

    useEffect(() => {
        fetchOrders();

        socket.on('orders:update', fetchOrders);

        return () => {
            socket.off('orders:update', fetchOrders);
        };
    }, [fetchOrders]);

    const sortedOrders = [...orders].sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
    });

    const tableHeaders = ['เลขออเดอร์', 'โต๊ะ', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = sortedOrders.map(order => [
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
            fetchOrders(); // <<<< reload ทันที
        } catch (err) {
            await alertSwal('เปลี่ยนสถานะไม่สำเร็จ', '', 'error');
        }
    };

    const handleCancelOrder = async (order_id) => {
        const result = await confirmSwal({
            title: 'ยกเลิกออเดอร์?',
            text: 'คุณต้องการยกเลิกออเดอร์นี้ใช่หรือไม่?',
            icon: 'warning',
            confirmText: 'ยกเลิกออเดอร์',
            cancelText: 'ไม่ยกเลิก',
        });

        if (!result.isConfirmed) return;

        try {
            await axios.post(`${API_BASE}/api/order/cancel`, { order_id });
            setPopupOrder(null);
            fetchOrders(); // <<<< reload ทันที
        } catch (err) {
            await alertSwal('ยกเลิกออเดอร์ไม่สำเร็จ', '', 'error');
        }
    };

    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ออเดอร์</span>
                    <div className="btn-con">
                        <SearchSlide onSearchChange={setOrderSearch} />
                        <button className='btn-full' onClick={() => handleNavigate('/admin/orders/full')}><AiOutlineFullscreen /></button>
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

            <ModalWrapper
                isOpen={popupOrder !== null}
                onClose={() => setPopupOrder(null)}
            >
                <PopupOrder
                    order={popupOrder}
                    onClose={() => setPopupOrder(null)}
                    onComplete={handleCompleteOrder}
                    onCancel={handleCancelOrder}
                />
            </ModalWrapper>
        </>
    )
}

export default DoingContent