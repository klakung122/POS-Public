const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import Tableic from '../../../components/svg/Tableic'
import Keypad from '../../../components/keypad/Keypad';
import Box from '../../../components/box/Box';
import { QRCodeCanvas } from 'qrcode.react';
import { FaUser, FaRegClock } from "react-icons/fa";
import { CgArrowsExchangeAlt } from "react-icons/cg";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import PopupTables from './PopupTables';
import PopupBuffet from './PopupBuffet';
import axios from 'axios';
import { toThaiTime } from '../../../utils/dateUtils';
import DragScroll from '../../../components/DragScroll';

function TablesContent() {
    const [selectedAreaId, setSelectedAreaId] = useState(null);
    const [areas, setAreas] = useState([]);
    const selectedArea = Array.isArray(areas)
        ? areas.find(area => area.id === selectedAreaId)
        : null;

    useEffect(() => {
        axios.get(`${API_BASE}/api/areas`)
            .then(res => {
                const arr = Array.isArray(res.data) ? res.data : [];
                setAreas(arr);
                if (arr.length > 0 && !selectedAreaId) {
                    setSelectedAreaId(arr[0].id);
                }
            })
            .catch(err => {
                // handle error ได้ตามสะดวก
            });
    }, []);


    return (
        <>
            <DragScroll className="drag-scroll-parent">
                <div className='box-row no-select'>
                    {areas.map(area => (
                        <Box
                            key={area.id}
                            className='box box-ms'
                            title={area.name}
                            onClick={() => setSelectedAreaId(area.id)}
                            isActive={selectedAreaId === area.id}
                        />
                    ))}
                </div>
            </DragScroll>

            {selectedAreaId && <Tables areaId={selectedAreaId} areaName={selectedArea?.name} />}
        </>
    )
}

function Tables({ areaId, areaName }) {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [pin, setPin] = useState('');
    const [qrUrl, setQrUrl] = useState('');
    const [popupmove, setpopupmove] = useState(false);
    const [showBuffetPopup, setShowBuffetPopup] = useState(false);
    const [selectedBuffets, setSelectedBuffets] = useState([]);
    const [buffetList, setBuffetList] = useState([]);
    const [enabled, setEnabled] = useState(false);
    const [customerCount, setCustomerCount] = useState(0);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/buffet`)
            .then(res => setEnabled(res.data.status === 1));
    }, []);

    useEffect(() => {
        if (!areaId) return;
        axios.get(`${API_BASE}/api/tables`, { params: { area_id: areaId } })
            .then(res => {
                setTables(Array.isArray(res.data) ? res.data : []);
                setSelectedTable(null);
            })
            .catch(err => {
            });
    }, [areaId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const customerCountNum = Number.parseInt(pin, 10) || 0;

        if (!customerCountNum || customerCountNum < 1) {
            await alertSwal('กรุณากรอกจำนวนลูกค้าที่โต๊ะ', '', 'warning');
            return;
        }
        if (!selectedTable?.id) {
            await alertSwal('ไม่พบหมายเลขโต๊ะ', 'เลือกโต๊ะก่อน', 'warning');
            return;
        }

        if (enabled) {
            setCustomerCount(customerCountNum);
            setShowBuffetPopup(true);
            return;
        }

        try {
            // ✅ ดึง user จาก cookie ผ่าน /api/me
            const { data: meRes } = await axios.get('/api/me');
            const me = meRes?.user;
            if (!me?.id) {
                await alertSwal('ยังไม่ได้ล็อกอิน', 'กรุณาเข้าสู่ระบบก่อนเปิดโต๊ะ', 'warning');
                return;
            }

            const res = await axios.post(`${API_BASE}/api/tables/open`, {
                table_id: Number(selectedTable.id),
                customer_count: Number(customerCountNum),
                user_id: Number(me.id),
                username: me.username || '',
                user_name: me.name || '',
            });

            const result = res.data;
            setQrUrl(result.order_url);

            const updated = await axios.get(`${API_BASE}/api/tables`, { params: { area_id: areaId } });
            const data = Array.isArray(updated?.data) ? updated.data : [];
            setTables(data);
            const updatedSelected = data.find(t => t.id === selectedTable.id);
            if (updatedSelected) setSelectedTable(updatedSelected);

        } catch (err) {
            const msg = err?.response?.data?.message || err?.response?.data?.error || err.message || '';
            console.error('[open] error:', err?.response || err);
            await alertSwal('เปิดโต๊ะล้มเหลว', msg, 'error');
        }
    };

    const openTable = async (customerCount, buffetArray = []) => {
        try {
            if (!selectedTable?.id) {
                await alertSwal('ไม่พบหมายเลขโต๊ะ', 'เลือกโต๊ะก่อน', 'warning');
                return;
            }
            const { data: meRes } = await axios.get('/api/me');
            const me = meRes?.user;
            if (!me?.id) {
                await alertSwal('ยังไม่ได้ล็อกอิน', 'กรุณาเข้าสู่ระบบก่อนเปิดโต๊ะ', 'warning');
                return;
            }

            const payload = {
                table_id: Number(selectedTable.id),
                customer_count: Number(customerCount),
                user_id: Number(me.id),
                username: me.username || '',
                user_name: me.name || '',
            };
            if (Array.isArray(buffetArray) && buffetArray.length > 0) {
                payload.buffets = buffetArray;
            }

            const res = await axios.post(`${API_BASE}/api/tables/open`, payload);
            const result = res.data;

            setQrUrl(result.order_url);

            const updated = await axios.get(`${API_BASE}/api/tables`, { params: { area_id: areaId } });
            const data = Array.isArray(updated?.data) ? updated.data : [];
            setTables(data);
            const updatedSelected = data.find(t => t.id === selectedTable.id);
            if (updatedSelected) setSelectedTable(updatedSelected);

            setShowBuffetPopup(false);
            setPin('');

        } catch (err) {
            const msg = err?.response?.data?.message || err?.response?.data?.error || err.message || '';
            console.error('[openTable] error:', err?.response || err);
            await alertSwal('เปิดโต๊ะล้มเหลว', msg, 'error');
        }
    };

    useEffect(() => {
        if (!selectedTable || selectedTable.status !== 1) {
            setQrUrl('');
            return;
        }

        let aborted = false;

        axios
            .get(`${API_BASE}/api/tables/${selectedTable.id}/order_token`)
            .then(res => {
                if (!aborted && res.data?.order_url) {
                    setQrUrl(res.data.order_url);
                }
            })
            .catch(err => {
                if (!aborted) console.error('[order_token] error:', err);
            });

        return () => { aborted = true; };
    }, [selectedTable, areaId]);


    const handleCloseTable = async () => {
        if (!selectedTable) return;

        const firstConfirm = await confirmSwal({
            title: `ปิดโต๊ะ ${selectedTable.table_name}?`,
            text: 'คุณแน่ใจหรือไม่ว่าต้องการปิดโต๊ะนี้',
            icon: 'warning',
            confirmText: 'ปิดโต๊ะ',
            cancelText: 'ยกเลิก',
        });

        if (!firstConfirm.isConfirmed) return;

        try {
            const res = await axios.post(`${API_BASE}/api/tables/close`, {
                table_id: selectedTable.id
            });
            const data = res.data;

            if (data.hasPending) {
                const confirmPending = await confirmSwal({
                    title: `ยังมีออเดอร์ที่รออยู่ ${data.pendingCount} รายการ`,
                    text: 'คุณต้องการปิดโต๊ะโดยยกเลิกรายการเหล่านี้หรือไม่?',
                    icon: 'warning',
                    confirmText: 'ยืนยันปิดโต๊ะ',
                    cancelText: 'ยกเลิก',
                });

                if (!confirmPending.isConfirmed) return;

                // เรียกซ้ำเพื่อปิดจริง
                await axios.post(`${API_BASE}/api/tables/close`, {
                    table_id: selectedTable.id,
                    force: true
                });
            }

            setQrUrl('');
            setSelectedTable(null);

            const updated = await axios.get(`${API_BASE}/api/tables`, { params: { area_id: areaId } });
            setTables(updated.data);

        } catch (err) {
            await alertSwal('เกิดข้อผิดพลาดในการปิดโต๊ะ', '', 'error');
        }
    };

    const handleTableClick = (table) => {
        if (table.status === 0) {
            setSelectedTable(table);
            setPin('');
        } else if (table.status === 1) {
            setSelectedTable(table);
        }
    };

    const handlePrintBill = async () => {
        if (!selectedTable) return;

        try {
            const res = await axios.get(`${API_BASE}/api/bills/pending/${selectedTable.id}`);
            const data = res.data;

            if (data.bill_id) {
                window.open(`/print-bill/${data.bill_id}`, '_blank');
            } else {
                await alertSwal('ไม่พบบิลที่ยังไม่ปิดของโต๊ะนี้', '', 'info');
            }
        } catch (err) {
            await alertSwal('เกิดข้อผิดพลาด', '', 'error');
        }
    };

    return (
        <div className='tablecontent'>
            <div className="con">
                <span className='sub-head'>{areaName}</span>
                <div className="table-con no-select">
                    {tables.map((table) => (
                        <div
                            className="tables"
                            key={table.id}
                            onClick={() => handleTableClick(table)}
                        >
                            <Tableic
                                className={`table-i 
                                    ${table.status === 1 ? 'busy-tablei' : ''} 
                                    ${selectedTable?.id === table.id ? 'active-tablei' : ''}
                                `}
                            />
                            <span>{table.table_name}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="con">
                {!selectedTable ? (
                    <div className="table-message">
                        <span>คลิกที่รูปเพื่อเลือกเปิดบิล</span>
                    </div>
                ) : selectedTable.status === 0 ? (
                    <>
                        <span className='sub-head'>โต๊ะ • {selectedTable.table_name}</span>
                        <form onSubmit={handleSubmit}>
                            <span className='count-people'>จำนวนลูกค้า <FaUser /></span>
                            <Keypad value={pin} onChange={setPin} />
                            <input type="hidden" name="pin" value={pin} />
                            <button className='keypad-btn' type="submit">เปิดโต๊ะ</button>
                        </form>
                    </>
                ) : selectedTable.status === 1 ? (
                    <>
                        <span className='sub-head'>โต๊ะ • {selectedTable.table_name}</span>
                        <div className="status-table">
                            <span><FaRegClock />{toThaiTime(selectedTable.opened_at, "HH:mm")}</span>
                            <span><FaUser />{selectedTable.customer_count} คน</span>
                        </div>
                        <div className='line' />
                        <div className="btn-con">
                            <button className='btn-move' onClick={() => { setpopupmove(true) }}><CgArrowsExchangeAlt /><span>ย้ายโต๊ะ</span></button>
                            <button className='btn-bill' onClick={handlePrintBill}>พิมพ์ใบแจ้งหนี้</button>
                        </div>
                        <div className="btn-con">
                            <button
                                className='btn-bill'
                                onClick={async () => {
                                    if (qrUrl) {
                                        window.open(qrUrl, '_blank');
                                    } else {
                                        await alertSwal('ยังไม่มีลิงก์สำหรับสั่งอาหาร', '', 'info');
                                    }
                                }}
                            >
                                เปิดลิงค์
                            </button>
                            <button
                                className="btn-bill"
                                onClick={() => {
                                    if (!qrUrl) return alertSwal('ยังไม่มีลิงก์สำหรับสั่งอาหาร', '', 'info');
                                    const token = qrUrl.split('/').pop();
                                    if (!token) return alertSwal('ไม่พบ token ของคิวอาร์', '', 'warning');
                                    window.open(`/print-qr/${token}`, '_blank');
                                }}
                            >
                                พิมพ์คิวอาร์โค้ด
                            </button>
                        </div>

                        <button className='btn-el' onClick={handleCloseTable}>ชำระเงิน</button>
                    </>
                ) : null}

            </div>

            <ModalWrapper isOpen={showBuffetPopup} onClose={() => { setShowBuffetPopup(false) }}>
                <PopupBuffet
                    onBack={() => setShowBuffetPopup(false)}
                    customerCount={customerCount}
                    onConfirm={async (buffetArray) => {
                        setShowBuffetPopup(false);
                        await openTable(customerCount, buffetArray); // เปิดโต๊ะ + buffet
                    }}
                />
            </ModalWrapper>

            <ModalWrapper isOpen={popupmove} onClose={() => { setpopupmove(false) }}>
                <PopupTables
                    selectedTableId={selectedTable?.id}
                    onBack={() => setpopupmove(false)}
                    onSuccess={async (targetTableCode) => {
                        setQrUrl('');

                        // 2. โหลดโต๊ะใหม่ทั้งหมด
                        const updatedTables = await axios.get(`${API_BASE}/api/tables`, { params: { area_id: areaId } });
                        setTables(updatedTables.data);

                        // 3. setSelectedTable โต๊ะปลายทาง (ค้นหาจาก table_name หรือ id ที่รับมา)
                        console.log('[popup move] type:', Array.isArray(updatedTables?.data), updatedTables?.data);
                        const target = Array.isArray(updatedTables?.data)
                            ? updatedTables.data.find(t => t.table_name === targetTableCode)
                            : null;
                        if (target) setSelectedTable(target);
                        // ถ้าต้องการเคลียร์ให้ user เลือกโต๊ะเอง setSelectedTable(null);
                    }}
                />
            </ModalWrapper>
        </div>
    );
}

export default TablesContent