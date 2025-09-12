// PopupBuffet.jsx
const API_BASE = (import.meta.env.VITE_API_BASE?.replace(/\/+$/, '') || '');

import React, { useState, useEffect } from 'react';
import { FaAngleLeft, FaPlus, FaMinus } from "react-icons/fa";
import { alertSwal } from '../../../utils/MySwal';
import axios from 'axios';

axios.defaults.withCredentials = true;

function safeArray(v) { return Array.isArray(v) ? v : []; }

function PopupBuffet({ onBack, customerCount = 0, onConfirm }) {
    const [buffetList, setBuffetList] = useState([]);
    const [selected, setSelected] = useState([]); // [{buffet_id, name, price}]
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let aborted = false;
        (async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/buffets`);
                if (!aborted) setBuffetList(safeArray(res?.data));
            } catch (err) {
                console.error('[GET /api/buffets] error:', err?.response || err);
                if (!aborted) {
                    setBuffetList([]);
                    await alertSwal('โหลดรายการบุฟเฟ่ต์ไม่สำเร็จ', '', 'error');
                }
            } finally {
                if (!aborted) setLoading(false);
            }
        })();
        return () => { aborted = true; };
    }, []);

    // เพิ่ม buffet
    const handleAdd = (bf) => {
        if (!bf || !bf.id) return;
        if (selected.some(x => x.buffet_id === bf.id)) return;
        setSelected(prev => [...prev, { buffet_id: bf.id, name: bf.name, price: bf.price }]);
    };

    // ลบ buffet
    const handleRemoveById = (id) => {
        setSelected(prev => prev.filter(x => x.buffet_id !== id));
    };

    const handleConfirm = async () => {
        if (!selected.length) {
            await alertSwal('ยังไม่ได้เลือกหัวบุฟเฟ่ต์', '', 'warning');
            return;
        }
        const qty = Number(customerCount) || 0;
        if (qty < 1) {
            await alertSwal('จำนวนลูกค้าไม่ถูกต้อง', '', 'warning');
            return;
        }
        const result = selected.map(bf => ({
            buffet_id: bf.buffet_id,
            quantity: qty
        }));
        onConfirm?.(result);
    };

    const available = safeArray(buffetList).filter(bf => !selected.some(x => x.buffet_id === bf.id));

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack} disabled={loading}><FaAngleLeft /></button>
                เลือกหัวบุฟเฟ่ต์
            </span>

            {loading ? (
                <div style={{ padding: 16, color: '#888' }}>กำลังโหลด...</div>
            ) : (
                <>
                    <div className="bffselect-con">
                        <div className="bffselect">
                            <span className='sub-sub-head'>หัวบุฟเฟ่ต์ที่เลือก</span>
                            {selected.length === 0 ? (
                                <div style={{ color: "#aaa", padding: 16 }}>ยังไม่ได้เลือก</div>
                            ) : (
                                selected.map(bf => (
                                    <div className="bff" key={bf.buffet_id}>
                                        <span>{bf.name} : {bf.price} /คน</span>
                                        <FaMinus
                                            className='bff-i-add'
                                            onClick={() => handleRemoveById(bf.buffet_id)}
                                            role="button"
                                            aria-label={`remove ${bf.name}`}
                                        />
                                    </div>
                                ))
                            )}
                            <div style={{ color: "#888", marginTop: 8 }}>
                                รวม: {Number(customerCount) || 0} คน
                            </div>
                        </div>

                        <div className="bffadd">
                            <span className='sub-sub-head'>หัวบุฟเฟ่ต์ที่มี</span>
                            {available.length === 0 ? (
                                <div style={{ color: "#aaa", padding: 16 }}>ไม่มีรายการให้เลือก</div>
                            ) : (
                                available.map(bf => (
                                    <div className="bff" key={bf.id}>
                                        <span>{bf.name} : {bf.price} /คน</span>
                                        <FaPlus
                                            className='bff-i-add'
                                            onClick={() => handleAdd(bf)}
                                            role="button"
                                            aria-label={`add ${bf.name}`}
                                        />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        className='btn-el'
                        disabled={selected.length === 0 || (Number(customerCount) || 0) < 1}
                        onClick={handleConfirm}
                    >
                        บันทึก
                    </button>
                </>
            )}
        </div>
    );
}

export default PopupBuffet;