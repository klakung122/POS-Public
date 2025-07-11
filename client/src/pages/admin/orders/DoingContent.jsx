const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Table from '../../../components/table/Table';
import PopupOrder from './PopupOrder';
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaEye } from "react-icons/fa";

function DoingContent() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = () => {
            axios.get(`${API_BASE}/api/order/pending`)
                .then(res => setOrders(Array.isArray(res.data) ? res.data : []))
                .catch(() => setOrders([]));
        };
        fetchOrders(); // โหลดทันที
        const interval = setInterval(fetchOrders, 3000); // ทุก 3 วิ
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        setLoading(true);
        axios.get(`${API_BASE}/api/order/pending`)
            .then(res => {
                setOrders(Array.isArray(res.data) ? res.data : []);
                setLoading(false);
            })
            .catch(err => {
                setOrders([]);
                setLoading(false);
            });
    }, []);

    const tableHeaders = ['เลขออเดอร์', 'โต๊ะ', 'เวลา', 'รายการอาหาร', 'ยอด', 'สถานะ', 'จัดการ'];
    const tableData = orders.map(order => [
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
            await axios.post(`${API_BASE}/api/order/complete`, {
                order_id
            });
            setPopupOrder(null); // ปิด popup
            // (ถ้าใช้ refreshKey, trigger refresh list ด้วย)
        } catch (err) {
            alert('เปลี่ยนสถานะไม่สำเร็จ');
        }
    }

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
                {loading ? (
                    <div className="loading-message">
                        <span>กำลังโหลดข้อมูล...</span>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="no-data-message">
                        <span>ไม่มีข้อมูลออเดอร์</span>
                    </div>
                ) : (
                    <Table headers={tableHeaders} data={tableData} />
                )}
            </div>

            <PopupOrder
                order={popupOrder}
                onClose={() => setPopupOrder(null)}
                onComplete={handleCompleteOrder}
            />
        </>
    )
}

export default DoingContent