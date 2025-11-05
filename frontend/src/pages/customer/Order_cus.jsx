const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { socket } from '../../socket.js';
import { useParams } from 'react-router-dom';
import { IoNewspaper } from "react-icons/io5";
import { FaConciergeBell, FaAngleLeft } from "react-icons/fa";
import Head_cus from './Head_cus';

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
    const [error, setError] = useState('');
    const [table, setTable] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const orderTotal = orderItems.reduce((sum, item) => sum + Number(item.total_price), 0);
    const groupedItems = groupByStatusAndDetail(orderItems);
    const [lang, setLang] = useState(() => sessionStorage.getItem('pos_lang') || 'th');

    useEffect(() => {
        sessionStorage.setItem('pos_lang', lang);
    }, [lang]);

    useEffect(() => {
        if (!table) return;
        axios.get(`${API_BASE}/api/order/current?table_id=${table.id}&lang=${lang}`)
            .then(res => setOrderItems(res.data))
            .catch(err => setError('โหลดออเดอร์ไม่สำเร็จ'));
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

    const emptyOrderLabelByLang = {
        th: "ยังไม่มีรายการอาหารในออเดอร์",
        en: "No items in the order yet",
        ja: "注文に料理がありません",
        zh: "订单中暂无菜品",
        ko: "주문에 음식이 없습니다",
        fr: "Aucun plat dans la commande",
        de: "Keine Gerichte in der Bestellung",
        ru: "В заказе нет блюд",
        es: "Aún no hay platos en el pedido",
        vi: "Chưa có món nào trong đơn hàng",
    };

    const currencyLabelByLang = {
        th: "บาท",
        default: "Baht"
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

    const orderStatusLabelByLang = {
        th: {
            pending: "กำลังรอ",
            completed: "สำเร็จ",
            canceled: "ยกเลิก",
            cancelled: "ยกเลิก",
        },
        en: {
            pending: "Pending",
            completed: "Completed",
            canceled: "Canceled",
            cancelled: "Canceled",
        },
        ja: {
            pending: "保留中",
            completed: "完了",
            canceled: "キャンセル",
            cancelled: "キャンセル",
        },
        zh: {
            pending: "待处理",
            completed: "完成",
            canceled: "已取消",
            cancelled: "已取消",
        },
        ko: {
            pending: "대기중",
            completed: "완료",
            canceled: "취소됨",
            cancelled: "취소됨",
        },
        fr: {
            pending: "En attente",
            completed: "Terminé",
            canceled: "Annulé",
            cancelled: "Annulé",
        },
        de: {
            pending: "Wartend",
            completed: "Abgeschlossen",
            canceled: "Storniert",
            cancelled: "Storniert",
        },
        ru: {
            pending: "В ожидании",
            completed: "Завершено",
            canceled: "Отменено",
            cancelled: "Отменено",
        },
        es: {
            pending: "Pendiente",
            completed: "Completado",
            canceled: "Cancelado",
            cancelled: "Cancelado",
        },
        vi: {
            pending: "Đang chờ",
            completed: "Hoàn thành",
            canceled: "Đã huỷ",
            cancelled: "Đã huỷ",
        },
    };

    const noteLabelByLang = {
        th: "หมายเหตุ",
        en: "Note",
        ja: "備考",
        zh: "备注",
        ko: "비고",
        fr: "Remarque",
        de: "Hinweis",
        ru: "Примечание",
        es: "Nota",
        vi: "Ghi chú",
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
                        label="History"
                        showSearch={false}
                        lang={lang}
                        setLang={setLang}
                    />

                    <div className="menu-con">
                        {groupedItems.length === 0 ? (
                            <div className="no-data-message"><span>{emptyOrderLabelByLang[lang]}</span></div>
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
                                            <span>{item.total_price} {currencyLabelByLang[lang] || currencyLabelByLang.default}</span>
                                            {item.choices && item.choices.length > 0 && (
                                                <div className='choice-list'>
                                                    {item.choices.map(choice => (
                                                        <span key={choice.id}> {choice.label}</span>
                                                    ))}
                                                </div>
                                            )}
                                            {item.note && <div className="cart-note">{noteLabelByLang[lang]}: {item.note}</div>}
                                            <div className={
                                                "status no-select" +
                                                (item.status === "completed" ? " fi" : item.status === "cancelled" ? " can" : "")
                                            }>
                                                {orderStatusLabelByLang[lang][item.status]}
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
                            <span>{totalLabelByLang[lang]} </span>
                            <span>{orderTotal.toLocaleString()} {currencyLabelByLang[lang] || currencyLabelByLang.default}</span>
                        </div>
                    </div>
                </main>
            )}

        </>
    )
}

export default Order_cus