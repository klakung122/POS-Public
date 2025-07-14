const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Dashboard.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../../components/sidebar/Sidebar';
import Table from '../../../components/table/Table';
import Analytic from '../../../components/analytic/Analytic';
import DropdownMenu from '../../../components/dropdown/DropdownMenu';
import Box from '../../../components/box/Box';
import SalesContent from './SalesContent';
import StockContent from './StockContent';
import TablesContent from './TablesContent';
import PopupOrder from '../orders/PopupOrder';
import { FaMoneyBillTrendUp } from "react-icons/fa6";
import { GoAlertFill } from "react-icons/go";
import { MdTableBar } from "react-icons/md";
import { FaCircle, FaAngleLeft, FaEye, FaSortUp } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";

function Dashboard() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('dashboard_activeComponent') || null;
    });

    const isMainPage = activeComponent === null;

    useEffect(() => {
        localStorage.setItem('dashboard_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent((prevComponent) =>
            prevComponent === component ? null : component
        );
    };

    return (
        <>
            <Sidebar />

            <main className='container'>
                <span className='head'>Dashboard</span>

                <div className='box-con no-select'>
                    <Box
                        title="ยอดขายวันนี้"
                        label1="ยอดรวม: ฿2,540"
                        label2="↑ +12% จากเมื่อวาน"
                        icon="money"
                        onClick={() => handleBoxClick('sales')}
                        isActive={activeComponent === 'sales'}
                    />
                    <Box
                        title="สต๊อกที่ใกล้หมด"
                        label1="4 รายการ"
                        icon="alert"
                        onClick={() => handleBoxClick('stock')}
                        isActive={activeComponent === 'stock'}
                    />
                    <Box
                        title="จัดการโต๊ะ"
                        label1="6 โต๊ะว่าง"
                        label2="12 โต๊ะ"
                        icon="table"
                        onClick={() => handleBoxClick('tables')}
                        isActive={activeComponent === 'tables'}
                    />
                </div>

                {isMainPage && <MainPage />}

                {activeComponent === 'sales' && <SalesContent />}
                {activeComponent === 'stock' && <StockContent />}
                {activeComponent === 'tables' && <TablesContent />}
            </main>
        </>
    )
}

function MainPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const fetchOrders = () => {
            axios.get(`${API_BASE}/api/order/pending`)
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

    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ออเดอร์</span>
                    <div className="btn-con">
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
                onCancel={handleCancelOrder}
                onComplete={handleCompleteOrder}
            />

        </>
    )
}

export default Dashboard