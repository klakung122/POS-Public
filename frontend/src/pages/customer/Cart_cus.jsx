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
    const [lang, setLang] = useState(() => sessionStorage.getItem('pos_lang') || 'th');

    useEffect(() => {
        sessionStorage.setItem('pos_lang', lang);
    }, [lang]);

    useEffect(() => {
        if (!table) return;
        axios.get(`${API_BASE}/api/cart/${table.id}?lang=${lang}`)
            .then(res => setCartItems(res.data))
            .catch(err => setError('โหลดตะกร้าไม่สำเร็จ'));
    }, [table, lang]);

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
        const res = await axios.get(`${API_BASE}/api/cart/${table.id}?lang=${lang}`);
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

    const orderAlertByLang = {
        th: {
            success: "สั่งอาหารเรียบร้อย!",
            error: "สั่งอาหารไม่สำเร็จ",
        },
        en: {
            success: "Order placed!",
            error: "Order failed",
        },
        ja: {
            success: "注文が完了しました！",
            error: "注文に失敗しました",
        },
        zh: {
            success: "下单成功！",
            error: "下单失败",
        },
        ko: {
            success: "주문이 완료되었습니다!",
            error: "주문 실패",
        },
        fr: {
            success: "Commande réussie !",
            error: "Échec de la commande",
        },
        de: {
            success: "Bestellung erfolgreich!",
            error: "Bestellung fehlgeschlagen",
        },
        ru: {
            success: "Заказ оформлен!",
            error: "Не удалось оформить заказ",
        },
        es: {
            success: "¡Pedido realizado!",
            error: "Error al realizar el pedido",
        },
        vi: {
            success: "Đặt món thành công!",
            error: "Đặt món thất bại",
        },
    };

    const handleOrder = async () => {
        try {
            const res = await axios.post(`${API_BASE}/api/order/create`, {
                table_id: table.id,
            });

            setCartItems([]);
            await alertSwal(orderAlertByLang[lang].success, '', 'success');
        } catch (err) {
            await alertSwal(orderAlertByLang[lang].error, '', 'error');
            console.error('order error:', err);
        }
    };

    const emptyCartLabelByLang = {
        th: "ยังไม่มีสินค้าในตะกร้า",
        en: "No items in cart",
        ja: "カートに商品がありません",
        zh: "购物车中暂无商品",
        ko: "장바구니에 상품이 없습니다",
        fr: "Aucun article dans le panier",
        de: "Keine Artikel im Warenkorb",
        ru: "Корзина пуста",
        es: "No hay productos en el carrito",
        vi: "Chưa có sản phẩm trong giỏ hàng",
    };

    const currencyLabelByLang = {
        th: "บาท",
        default: "Baht"
    };

    const notePrefixByLang = {
        th: "หมายเหตุ:",
        en: "Note:",
        ja: "メモ：",
        zh: "备注：",
        ko: "비고:",
        fr: "Remarque :",
        de: "Hinweis:",
        ru: "Примечание:",
        es: "Nota:",
        vi: "Ghi chú:",
    };

    const totalLabelByLang = {
        th: "รวมทั้งสิ้น :",
        en: "Total:",
        ja: "合計：",
        zh: "合计：",
        ko: "총액:",
        fr: "Total :",
        de: "Summe:",
        ru: "Итого:",
        es: "Total:",
        vi: "Tổng cộng:",
    };

    const orderFoodLabelByLang = {
        th: "สั่งอาหาร",
        en: "Order food",
        ja: "注文する",
        zh: "下单",
        ko: "주문하기",
        fr: "Commander",
        de: "Bestellen",
        ru: "Заказать еду",
        es: "Pedir comida",
        vi: "Đặt món",
    };

    return (
        <>
            {error ? (
                <div className="no-data-message"><span>⛔ {error}</span></div>
            ) : !table ? (
                <div className='loading-message'>Loading...</div>
            ) : (
                <main>
                    <Head_cus
                        table={table}
                        order_token={order_token}
                        label="Cart"
                        showSearch={false}
                        lang={lang}
                        setLang={setLang}
                    />

                    <div className="menu-con">
                        {groupedCartItems.length === 0 ? (
                            <div className="no-data-message"><span>{emptyCartLabelByLang[lang]}</span></div>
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
                                            <span>{parseFloat(item.total_price) > 0 &&
                                                `${parseFloat(item.total_price) % 1 === 0
                                                    ? parseInt(item.total_price)
                                                    : parseFloat(item.total_price).toFixed(2)}`
                                            } {currencyLabelByLang[lang] || currencyLabelByLang.default}</span>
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
                                                    <span>{notePrefixByLang[lang]} {item.note}</span>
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
                            <span>{totalLabelByLang[lang]} </span>
                            <span>{cartTotal.toLocaleString()} {currencyLabelByLang[lang] || currencyLabelByLang.default}</span>
                        </div>
                    </div>
                    <div className="btnel-con">
                        <button
                            className='btn-el'
                            onClick={handleOrder}
                            disabled={groupedCartItems.length === 0}
                        >
                            {orderFoodLabelByLang[lang]}
                        </button>
                    </div>
                </main>
            )
            }
        </ >
    )
}

export default Cart_cus