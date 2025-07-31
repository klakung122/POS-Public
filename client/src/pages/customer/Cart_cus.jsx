const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { socket } from '../../socket.js';
import { IoNewspaper } from "react-icons/io5";
import { FaConciergeBell, FaPlus, FaMinus, FaAngleLeft } from "react-icons/fa";
import { useParams } from 'react-router-dom';
import { alertSwal, confirmSwal } from '../../utils/MySwal';
import Head_cus from './Head_cus';

function groupCartItems(cartItems) {
    // key: menu_id + sorted choice id, value: item
    const map = {};
    for (const item of cartItems) {
        // สร้าง key: menu_id-1,2,3 (เรียง choice id)
        const choiceIds = item.choices?.map(c => c.id).sort((a, b) => a - b).join(',');
        const key = `${item.menu_id}-${choiceIds || ''}`;

        if (!map[key]) {
            map[key] = { ...item };
        } else {
            // ถ้ามีอยู่แล้ว sum quantity และอัปเดต total_price
            map[key].quantity += item.quantity;
            map[key].total_price = (
                Number(map[key].total_price) + Number(item.total_price)
            ).toFixed(2);
        }
    }
    // คืน array
    return Object.values(map);
}

function Cart_cus() {
    const { order_token } = useParams();
    const [table, setTable] = useState(null);
    const [error, setError] = useState('');
    const [cartItems, setCartItems] = useState([]);
    const groupedCartItems = groupCartItems(cartItems);
    const cartTotal = groupedCartItems.reduce((sum, item) => sum + Number(item.total_price), 0);

    useEffect(() => {
        if (!table) return;
        axios.get(`${API_BASE}/api/cart/${table.id}`)
            .then(res => setCartItems(res.data))
            .catch(err => setError('โหลดตะกร้าไม่สำเร็จ'));
    }, [table]);

    useEffect(() => {
        const fetchTable = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/table-by-token`, {
                    params: { token: order_token }
                });
                setTable(res.data);
            } catch (err) {
                const msg = err.response?.data?.error || 'ไม่พบโต๊ะหรือโต๊ะถูกปิดไปแล้ว';
                setError(msg);
            }
        };
        fetchTable();

        socket.on("tables:update", fetchTable);

        return () => {
            socket.off("tables:update", fetchTable);
        };
    }, [order_token]);

    const decreaseQty = async (item) => {
        try {
            await axios.post(`${API_BASE}/api/cart/decrease`, {
                cart_item_id: item.cart_item_id,
            });
            await updateCart();
        } catch (err) {
            console.error('ลดจำนวนไม่สำเร็จ:', err);
        }
    };

    const updateCart = async () => {
        const res = await axios.get(`${API_BASE}/api/cart/${table.id}`);
        setCartItems(res.data); // หรือ setCartItemsFromDB ถ้าใช้ชื่ออื่น
    };

    const increaseQty = async (item) => {
        await axios.post(`${API_BASE}/api/cart/add`, {
            table_id: table.id,
            menu_id: item.menu_id,
            quantity: 1,
            note: item.note || '',
            choices: (item.choices || []).map(c => c.id),
        });
        await updateCart();
    };

    const handleOrder = async () => {
        try {
            const res = await axios.post(`${API_BASE}/api/order/create`, {
                table_id: table.id,
            });

            // ถ้าสำเร็จ แนะนำให้ refresh cart หรือ redirect ไปหน้าประวัติ/รออาหาร
            setCartItems([]);
            await alertSwal('สั่งอาหารเรียบร้อย!', '', 'success');
        } catch (err) {
            await alertSwal('สั่งอาหารไม่สำเร็จ', '', 'error');
            console.error('order error:', err);
        }
    };

    return (
        <>
            {error ? (
                <div className="no-data-message"><span>⛔ {error}</span></div>
            ) : !table ? (
                <div className='loading-message'>กำลังโหลด...</div>
            ) : (
                <main>
                    <Head_cus
                        table={table}
                        order_token={order_token}
                        label="Cart"
                        showSearch={false}
                    />

                    <div className="menu-con">
                        {groupedCartItems.length === 0 ? (
                            <div className="no-data-message"><span>ยังไม่มีสินค้าในตะกร้า</span></div>
                        ) : (
                            groupedCartItems.map(item => (
                                <div key={item.cart_item_id + '-' + (item.choices?.map(c => c.id).join(',') || '')}>
                                    <div className="pop-menus no-select">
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
                                                        <span key={choice.id}>
                                                            , {choice.label || `#${choice.id}`}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                            {item.note && item.note.trim() !== '' && (
                                                <div className="cart-note">
                                                    <span>หมายเหตุ: {item.note}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="add-menu">
                                            <FaMinus className='minus' onClick={() => decreaseQty(item)} />
                                            <span>{item.quantity}</span>
                                            <FaPlus className='plus' onClick={() => increaseQty(item)} />
                                        </div>
                                    </div>
                                    <div className="line-pop" />
                                </div>
                            ))
                        )}
                        <div className="cart-total">
                            <span>รวมทั้งสิ้น : </span>
                            <span>{cartTotal.toLocaleString()} บาท</span>
                        </div>
                    </div>
                    <div className="btnel-con">
                        <button
                            className='btn-el'
                            onClick={handleOrder}
                            disabled={groupedCartItems.length === 0}
                        >
                            สั่งอาหาร
                        </button>
                    </div>
                </main>
            )
            }
        </ >
    )
}

export default Cart_cus