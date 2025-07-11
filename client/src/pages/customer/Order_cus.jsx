const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { IoNewspaper } from "react-icons/io5";
import { FaConciergeBell, FaAngleLeft } from "react-icons/fa";

function groupByStatusAndDetail(items) {
    const map = {};
    for (const item of items) {
        const choiceKey = item.choices?.map(c => c.id).sort().join(',') || '';
        const noteKey = item.note || '';
        const status = item.status;
        const key = `${item.menu_id}|${choiceKey}|${noteKey}|${status}`;
        if (!map[key]) {
            map[key] = { ...item, quantity: 0, total_price: 0 };
        }
        map[key].quantity += item.quantity;
        map[key].total_price = Number(map[key].total_price) + Number(item.total_price);
    }
    // sort: pending/doing (กำลังรอ) > completed > cancelled
    const sortStatus = (s) =>
        s === "pending" || s === "doing" ? 1 :
            s === "completed" ? 2 : 3;
    return Object.values(map).sort((a, b) => sortStatus(a.status) - sortStatus(b.status));
}

function Order_cus() {
    const { order_token } = useParams();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [table, setTable] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const orderTotal = orderItems.reduce((sum, item) => sum + Number(item.total_price), 0);
    const groupedItems = groupByStatusAndDetail(orderItems);

    useEffect(() => {
        if (!table) return;
        axios.get(`${API_BASE}/api/order/current?table_id=${table.id}`)
            .then(res => setOrderItems(res.data))
            .catch(err => setError('โหลดออเดอร์ไม่สำเร็จ'));
    }, [table]);

    useEffect(() => {
        fetch(`${API_BASE}/api/table-by-token?token=${order_token}`)
            .then(res => {
                if (!res.ok) throw new Error('ไม่พบโต๊ะหรือโต๊ะถูกปิดไปแล้ว');
                return res.json();
            })
            .then(data => setTable(data))
            .catch(err => setError(err.message));
    }, [order_token]);

    const handleNavigate = (path) => {
        navigate(path);
    };

    return (
        <>
            {error ? (
                <div className="no-data-message"><span>⛔ {error}</span></div>
            ) : !table ? (
                <div className='loading-message'>กำลังโหลด...</div>
            ) : (
                <main>
                    <div className="header">
                        <div className="header-ul">
                            <span>
                                <button type="button" onClick={() => handleNavigate(`..`)}><FaAngleLeft /></button>
                                โต๊ะ : {table.table_name}
                            </span>
                            <div className="btn-con">
                                <FaConciergeBell className='ul-i' />
                                <IoNewspaper className='ul-i' />
                            </div>
                        </div>
                        <span>History</span>
                    </div>

                    <div className="menu-con">
                        {groupedItems.length === 0 ? (
                            <div className="no-data-message"><span>ยังไม่มีรายการอาหารในออเดอร์</span></div>
                        ) : (
                            groupedItems.map(item => (
                                <div key={`${item.menu_id}-${item.status}-${item.choices?.map(c => c.id).join(',')}-${item.note || ''}`}>
                                    <div className="pop-menus">
                                        <img
                                            src={item.image_url
                                                ? `${API_BASE}/uploads/${item.image_url}`
                                                : `${API_BASE}/uploads/noimage.jpeg`}
                                            alt={item.menu_name}
                                        />
                                        <div className="menus-span">
                                            <span className='menu-name'>{item.menu_name}</span>
                                            <span>{item.total_price} บาท</span>
                                            {item.choices && item.choices.length > 0 && (
                                                <div className='choice-list'>
                                                    {item.choices.map(choice => (
                                                        <span key={choice.id}> {choice.label}</span>
                                                    ))}
                                                </div>
                                            )}
                                            {item.note && <div className="cart-note">หมายเหตุ: {item.note}</div>}
                                            <div className={
                                                "status no-select" +
                                                (item.status === "completed" ? " fi" : item.status === "cancelled" ? " can" : "")
                                            }>
                                                {item.status === "pending"
                                                    ? "กำลังรอ"
                                                    : item.status === "completed"
                                                        ? "สำเร็จ"
                                                        : "ยกเลิก"}
                                            </div>
                                        </div>
                                        <div className="add-menu">
                                            <span>x {item.quantity}</span>
                                        </div>
                                    </div>
                                    <div className="line-pop" />
                                </div>
                            ))
                        )}

                        <div className="cart-total">
                            <span>รวมทั้งสิ้น : </span>
                            <span>{orderTotal.toLocaleString()} บาท</span>
                        </div>
                    </div>
                </main>
            )}

        </>
    )
}

export default Order_cus