const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Orders.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { socket } from '../../../socket.js';
import Box from '../../../components/box/Box';
import DoingContent from './DoingContent';
import DoneContent from './DoneContent';
import CancelContent from './CancelContent';
import Table from '../../../components/table/Table';
import DateSlide from '../../../components/functionslide/DateSlide';
import SearchSlide from '../../../components/functionslide/SearchSlide';
import PopupOrder from './PopupOrder';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import { toTime } from '../../../utils/dateUtils.js';
import DragScroll from '../../../components/DragScroll.jsx';

function Orders() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return sessionStorage.getItem('orders_activeComponent') || 'all';
    });

    useEffect(() => {
        sessionStorage.setItem('orders_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <main className='container'>
                <span className='head'>Orders</span>

                <DragScroll className='drag-scroll-parent'>
                    <div className='box-row no-select'>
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
                </DragScroll>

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
    const [orderSearch, setOrderSearch] = useState('');

    // สร้าง todayStr
    const todayStr = (() => {
        const d = new Date();
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear()).slice(-2);
        return `${day}${month}${year}`;
    })();

    // ดึงข้อมูลที่ backend กรองมาให้แล้ว
    const fetchOrders = React.useCallback(() => {
        setLoading(true);
        // ส่ง query param ไปตามที่ user กำลังเลือก
        const params = [];
        // เลือกวันอะไร ถ้าไม่เลือก ให้ default เป็นวันนี้
        const dateQuery = orderDate.length === 6 ? orderDate : todayStr;
        if (dateQuery) params.push(`date=${dateQuery}`);
        if (orderSearch.length > 0) params.push(`search=${orderSearch}`);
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

    // (ลบ filter ของเดิมออก, ไม่ต้อง filter client อีกแล้ว)
    const sortedOrders = [...orders].sort((a, b) => {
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
        toTime(order.created_at),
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
            await axios.post(`${API_BASE}/api/order/complete`, { order_id });
            setPopupOrder(null);
            fetchOrders();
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
            fetchOrders();
        } catch (err) {
            await alertSwal('ยกเลิกออเดอร์ไม่สำเร็จ', '', 'error');
        }
    };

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
                                : `ไม่มีข้อมูลออเดอร์${orderDate ? "ในวันนี้" : ""}`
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
                    onCancel={handleCancelOrder}
                    onComplete={handleCompleteOrder}
                />
            </ModalWrapper>
        </>
    );
}
export default Orders