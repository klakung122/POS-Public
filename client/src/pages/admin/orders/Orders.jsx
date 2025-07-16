const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Orders.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../../components/sidebar/Sidebar';
import Box from '../../../components/box/Box';
import DoingContent from './DoingContent';
import DoneContent from './DoneContent';
import CancelContent from './CancelContent';
import Table from '../../../components/table/Table';
import DateSlide from '../../../components/functionslide/DateSlide';
import PopupOrder from './PopupOrder';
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

                <div className='box-con box-overflow no-select'>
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
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderDate, setOrderDate] = useState('');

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
        if (orderDate.length === 6) return getOrderDateStr(order) === orderDate;
        return getOrderDateStr(order) === todayStr;
    });

    useEffect(() => {
        setLoading(true);
        const fetchOrders = () => {
            axios.get(`${API_BASE}/api/order/all`)
                .then(res => {
                    setOrders(Array.isArray(res.data) ? res.data : []);
                    setLoading(false);
                })
                .catch(() => {
                    setOrders([]);
                    setLoading(false);
                });
        };
        fetchOrders();
        const interval = setInterval(fetchOrders, 3000);
        return () => clearInterval(interval);
    }, []);

    const sortedOrders = [...filteredOrders].sort((a, b) => {
        if (a.status === 'pending' && b.status === 'pending') {
            return new Date(a.created_at) - new Date(b.created_at);
        }
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return new Date(b.created_at) - new Date(a.created_at);
    });

    const tableHeaders = ['เลขออเดอร์', 'โต๊ะ', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = sortedOrders.map(order => [
        order.order_number,
        order.table_name,
        new Date(order.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        order.items.map(i => i.menu_name).join(','),
        order.total_price + ' THB',
        <div
            className={
                'status no-select' +
                (order.status === 'pending'
                    ? ''
                    : order.status === 'completed'
                        ? ' fi'
                        : order.status === 'cancelled'
                            ? ' can'
                            : '')
            }
        >
            {order.status === 'pending'
                ? 'กำลังรอ'
                : order.status === 'completed'
                    ? 'สำเร็จ'
                    : order.status === 'cancelled'
                        ? 'ยกเลิก'
                        : order.status}
        </div>,
        <div className='btn-con'>
            <button
                className='btn-check'
                onClick={() => setPopupOrder(order)}
            >
                <FaEye />
            </button>
        </div>
    ]);

    const handleCompleteOrder = async (order_id) => {
        try {
            await axios.post(`${API_BASE}/api/order/complete`, {
                order_id
            });
            setPopupOrder(null); // ปิด popup
            // (ถ้าใช้ refreshKey, trigger refresh list ด้วย)
        } catch (err) {
            alert('เปลี่ยนสถานะไม่สำเร็จ');
        }
    }

    const handleCancelOrder = async (order_id) => {
        // ถามก่อนค่อยยิง axios!
        if (!window.confirm('คุณต้องการยกเลิกออเดอร์นี้ใช่หรือไม่?')) {
            return; // ไม่ยกเลิก
        }
        try {
            await axios.post(`${API_BASE}/api/order/cancel`, {
                order_id
            });
            setPopupOrder(null);
            // (option: refresh list)
        } catch (err) {
            alert('ยกเลิกออเดอร์ไม่สำเร็จ');
        }
    };

    const [popupOrder, setPopupOrder] = useState(null);
    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ออเดอร์</span>
                    <div className="btn-con">
                        <DateSlide onDateChange={setOrderDate} />
                    </div>
                </div>
                {loading ? (
                    <div className="loading-message">
                        <span>กำลังโหลดข้อมูล...</span>
                    </div>
                ) : tableData.length === 0 ? (
                    <div className="no-data-message">
                        <span>ไม่มีข้อมูลออเดอร์{orderDate ? " ในวันนี้" : ""}</span>
                    </div>
                ) : (
                    <Table headers={tableHeaders} data={tableData} />
                )}
            </div>

            <PopupOrder
                order={popupOrder}
                onClose={() => setPopupOrder(null)}
                onCancel={handleCancelOrder}
                onComplete={handleCompleteOrder}
            />
        </>
    )
}
export default Orders