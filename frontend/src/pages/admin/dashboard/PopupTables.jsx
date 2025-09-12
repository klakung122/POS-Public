// PopupTables.jsx
const API_BASE = (import.meta.env.VITE_API_BASE?.replace(/\/+$/, '') || '');

import React, { useState } from 'react';
import { FaAngleLeft } from "react-icons/fa";
import { alertSwal } from '../../../utils/MySwal';
import axios from "axios";

axios.defaults.withCredentials = true;

function PopupTables({ onBack, selectedTableId, onSuccess }) {
    const [targetCode, setTargetCode] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const code = targetCode.trim().toUpperCase();
        if (!code) {
            await alertSwal('กรุณากรอกรหัสโต๊ะปลายทาง', '', 'warning');
            return;
        }
        if (!selectedTableId) {
            await alertSwal('ไม่พบโต๊ะต้นทาง', '', 'warning');
            return;
        }

        try {
            setLoading(true);
            const { data } = await axios.post(`${API_BASE}/api/tables/move`, {
                from_table_id: Number(selectedTableId),
                to_table_code: code,
            });

            if (data?.success) {
                await alertSwal('ย้ายโต๊ะสำเร็จ!', '', 'success');
                // ส่ง code กลับไปให้ parent ใช้ค้นหาโต๊ะปลายทาง
                onSuccess?.(code);
                onBack?.();
            } else {
                const errMsg = data?.error || 'ย้ายโต๊ะไม่สำเร็จ';
                await alertSwal(errMsg, '', 'error');
            }
        } catch (err) {
            console.error('[tables/move] error:', err?.response || err);
            const errMsg =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                'เกิดข้อผิดพลาด';
            await alertSwal(errMsg, '', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack} disabled={loading}>
                    <FaAngleLeft />
                </button>
                ย้ายโต๊ะ
            </span>

            <form onSubmit={handleSubmit}>
                <label>รหัสโต๊ะปลายทาง</label>
                <input
                    type="text"
                    className='input'
                    value={targetCode}
                    onChange={(e) => setTargetCode(e.target.value)}
                    placeholder="เช่น T02"
                    disabled={loading}
                />
                <button className='btn-el' type="submit" disabled={loading}>
                    {loading ? 'กำลังย้าย...' : 'บันทึก'}
                </button>
            </form>
        </div>
    );
}

export default PopupTables;