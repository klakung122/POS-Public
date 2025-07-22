const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import Tableic from '../../../components/svg/Tableic'
import Keypad from '../../../components/keypad/Keypad';
import Box from '../../../components/box/Box';
import { QRCodeCanvas } from 'qrcode.react';
import { FaUser, FaRegClock } from "react-icons/fa";
import { CgArrowsExchangeAlt } from "react-icons/cg";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';

function TablesContent() {
    const [selectedAreaId, setSelectedAreaId] = useState(null);
    const [areas, setAreas] = useState([]);
    const selectedArea = areas.find(area => area.id === selectedAreaId);

    useEffect(() => {
        fetch(`${API_BASE}/api/areas`)
            .then(res => res.json())
            .then(data => {
                setAreas(data);
                if (data.length > 0 && !selectedAreaId) {
                    setSelectedAreaId(data[0].id);
                }
            });
    }, []);

    return (
        <>
            <div className='box-con box-overflow no-select'>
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

            {selectedAreaId && <Tables areaId={selectedAreaId} areaName={selectedArea?.name} />}
        </>
    )
}

function Tables({ areaId, areaName }) {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [pin, setPin] = useState('');
    const [showQR, setShowQR] = useState(false);
    const [qrUrl, setQrUrl] = useState('');

    useEffect(() => {
        if (!areaId) return;

        fetch(`${API_BASE}/api/tables?area_id=${areaId}`)
            .then(res => res.json())
            .then(data => {
                setTables(data);
                setSelectedTable(null);
            });
    }, [areaId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const customerCount = parseInt(pin) || 0;

        if (!customerCount || customerCount < 1) {
            await alertSwal('กรุณากรอกจำนวนลูกค้าที่โต๊ะ', '', 'warning');
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const res = await fetch(`${API_BASE}/api/tables/open`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table_id: selectedTable.id,
                    customer_count: customerCount,
                    user_id: user.id,
                    username: user.username,
                    user_name: user.name
                }),
            });

            const result = await res.json();

            localStorage.setItem(`qrUrl_table_${selectedTable.id}`, result.order_url);
            localStorage.setItem(`showQR_table_${selectedTable.id}`, 'true');
            setQrUrl(result.order_url);
            setShowQR(true);

            const updated = await fetch(`${API_BASE}/api/tables?area_id=${areaId}`).then(res => res.json());
            setTables(updated);
            const updatedSelected = updated.find(t => t.id === selectedTable.id);
            if (updatedSelected) {
                setSelectedTable(updatedSelected);
            }

        } catch (err) {
            await alertSwal('เปิดโต๊ะล้มเหลว', '', 'error');
        }
    };

    useEffect(() => {
        if (!selectedTable) {
            setQrUrl('');
            setShowQR(false);
            return;
        }
        const savedUrl = localStorage.getItem(`qrUrl_table_${selectedTable.id}`);
        const savedShow = localStorage.getItem(`showQR_table_${selectedTable.id}`) === 'true';

        if (savedUrl && savedShow) {
            setQrUrl(savedUrl);
            setShowQR(true);
        } else {
            setQrUrl('');
            setShowQR(false);
        }
    }, [selectedTable]);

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
            const res = await fetch(`${API_BASE}/api/tables/close`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ table_id: selectedTable.id }),
            });

            const data = await res.json();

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
                await fetch(`${API_BASE}/api/tables/close`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ table_id: selectedTable.id, force: true }),
                });
            }

            localStorage.removeItem(`qrUrl_table_${selectedTable.id}`);
            localStorage.removeItem(`showQR_table_${selectedTable.id}`);
            setShowQR(false);
            setQrUrl('');
            setSelectedTable(null);

            const updated = await fetch(`${API_BASE}/api/tables?area_id=${areaId}`).then(res => res.json());
            setTables(updated);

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
            console.log(`โต๊ะ ${table.table_name} กำลังใช้งาน`);
        }
    };

    const handlePrintBill = async () => {
        if (!selectedTable) return;

        try {
            const res = await fetch(`${API_BASE}/api/bills/pending/${selectedTable.id}`);
            const data = await res.json();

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
                            <button className='keypad-btn' type="submit">พิมพ์ QR Code</button>
                        </form>
                    </>
                ) : selectedTable.status === 1 ? (
                    <>
                        <span className='sub-head'>โต๊ะ • {selectedTable.table_name}</span>
                        <div className="status-table">
                            <span><FaRegClock />{selectedTable.opened_at
                                ? new Date(selectedTable.opened_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
                                : '--:--'}</span>
                            <span><FaUser />{selectedTable.customer_count} คน</span>
                        </div>
                        <div className='line' />
                        <div className="btn-con">
                            <button className='btn-move'><CgArrowsExchangeAlt /><span>ย้ายโต๊ะ</span></button>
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
                                เปิดลิงค์สั่งอาหาร
                            </button>
                        </div>
                        <button className='btn-el' onClick={handleCloseTable}>ชำระเงิน</button>

                        {showQR && (
                            <div className="qr-container">
                                <QRCodeCanvas value={qrUrl} size={256} />
                            </div>
                        )}
                    </>
                ) : null}

            </div>
        </div>
    );
}

export default TablesContent