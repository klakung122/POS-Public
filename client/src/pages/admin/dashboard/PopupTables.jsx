const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState } from 'react';
import { FaAngleLeft } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';

function PopupTables({ onBack, selectedTableId, onSuccess }) {
    const [targetCode, setTargetCode] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!targetCode.trim()) return;

        try {
            const res = await fetch(`${API_BASE}/api/tables/move`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    from_table_id: selectedTableId,
                    to_table_code: targetCode.trim()
                }),
            });

            const result = await res.json();
            if (result.success) {
                await alertSwal('ย้ายโต๊ะสำเร็จ!', '', 'success');
                onSuccess();
                onBack();
            } else {
                await alertSwal(result.error || 'ย้ายโต๊ะไม่สำเร็จ', '', 'error');
            }
        } catch (err) {
            console.error(err);
            await alertSwal('เกิดข้อผิดพลาด', '', 'error');
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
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
                />
                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    );
}

export default PopupTables;