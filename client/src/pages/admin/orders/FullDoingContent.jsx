const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import { AiOutlineFullscreenExit } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { socket } from '../../../socket.js';
import axios from 'axios';

function FullDoingContent() {
    const [orders, setOrders] = useState([]);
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
        const params = [];
        const dateQuery = orderDate.length === 6 ? orderDate : todayStr;
        if (dateQuery) params.push(`date=${dateQuery}`);
        if (orderSearch.length > 0) params.push(`search=${orderSearch}`);
        if (orderStatus) params.push(`status=${orderStatus}`);
        const url = `${API_BASE}/api/order?${params.join('&')}`;

        axios.get(url)
            .then(res => {
                setOrders(Array.isArray(res.data) ? res.data : []);
            })
            .catch(() => {
                setOrders([]);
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

    const [popupOrder, setPopupOrder] = useState(null);

    const handleCompleteOrder = async (order_id) => {
        try {
            await axios.post(`${API_BASE}/api/order/complete`, { order_id });
            setPopupOrder(null);
            fetchOrders();
        } catch (err) {
            await alertSwal('เปลี่ยนสถานะไม่สำเร็จ', '', 'error');
        }
    };

    return (
        <div className='fulldoing-con'>
            <div className='con'>
                <div className="title-con">
                    <span className='head'>ออเดอร์</span>
                    <div className="btn-con">
                        <button type="button" className='btn-full' onClick={() => handleNavigate('/admin/orders')}><AiOutlineFullscreenExit /></button>
                    </div>
                </div>
                <div className="orders-grid">
                    {sortedOrders.map(order => (
                        <div key={order.id} className={`order-card status-pending`}>
                            <div className="order-card-top">
                                <div className="order-head">
                                    <span className="order-id">{order.order_number}</span>||
                                    <span className="order-table">{order.table_name}</span>||
                                    <span className="order-time">{new Date(order.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <ul className="order-items">
                                    {order.items?.map(item =>
                                        <li key={item.id} className="order-item">
                                            {item.menu_name}
                                            {/* โชว์ choices ถ้ามี */}
                                            {item.choices && item.choices.length > 0 && (
                                                <span className="item-choices">
                                                    {' '}(
                                                    {item.choices.map(c => c.label).join(', ')}
                                                    )
                                                </span>
                                            )}
                                            <b> x {item.quantity}</b>
                                            {item.note && item.note.trim() !== '' && (
                                                <div className="item-note">
                                                    โน้ต: {item.note}
                                                </div>
                                            )}
                                        </li>
                                    )}
                                </ul>
                            </div>
                            {order.status !== 'done' && (
                                <button
                                    className="btn-el"
                                    onClick={() => handleCompleteOrder(order.id)}
                                >เสร็จแล้ว</button>
                            )}
                        </div>
                    ))}
                    {sortedOrders.length === 0 && <div className="no-orders">ไม่มีออเดอร์ที่รอทำ</div>}
                </div>
            </div>
        </div>
    )
}

export default FullDoingContent