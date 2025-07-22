const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';

function AddTable({ onBack, area }) {
    const isEdit = !!area;
    const [areaName, setAreaName] = useState('');
    const [tableCount, setTableCount] = useState('');
    const [tablePrefix, setTablePrefix] = useState('');

    useEffect(() => {
        if (isEdit) {
            setAreaName(area.name);
        }
    }, [area]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!areaName.trim()) {
            await alertSwal('กรุณากรอกชื่อพื้นที่', '', 'warning');
            return;
        }

        if (isEdit) {
            // ✅ UPDATE AREA NAME
            try {
                const res = await fetch(`${API_BASE}/api/areas/${area.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: areaName.trim() }),
                });

                if (res.ok) {
                    await alertSwal('อัปเดตสำเร็จ', '', 'success');
                    onBack();
                } else {
                    await alertSwal('เกิดข้อผิดพลาด', '', 'error');
                }
            } catch (err) {
                console.error(err);
                await alertSwal('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์', '', 'error');
            }
        } else {
            // ✅ CREATE NEW AREA + TABLES
            const payload = {
                areaName: areaName.trim(),
                tableCount: parseInt(tableCount),
                tablePrefix: tablePrefix.trim() || 'T',
            };

            try {
                const res = await fetch(`${API_BASE}/api/areas-with-tables`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                if (res.ok) {
                    await alertSwal('บันทึกสำเร็จ', '', 'success');
                    setAreaName('');
                    setTableCount('');
                    setTablePrefix('');
                    onBack();
                } else {
                    await alertSwal('เกิดข้อผิดพลาด', '', 'error');
                }
            } catch (err) {
                console.error(err);
                await alertSwal('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์', '', 'error');
            }
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                {isEdit ? 'แก้ไขชื่อพื้นที่' : 'เพิ่มพื้นที่ใหม่'}
            </span>
            <form onSubmit={handleSubmit}>
                <label>ชื่อพื้นที่</label>
                <input
                    type="text"
                    className="input"
                    value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                />

                {!isEdit && (
                    <>
                        <label>จำนวนโต๊ะ</label>
                        <input
                            type="number"
                            className="input"
                            value={tableCount}
                            onChange={(e) => setTableCount(e.target.value)}
                        />

                        <label>รหัสโต๊ะ(ถ้ามี)</label>
                        <input
                            type="text"
                            className="input"
                            value={tablePrefix}
                            onChange={(e) => setTablePrefix(e.target.value)}
                        />
                    </>
                )}
                <button className='btn-el' type="submit">{isEdit ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
            </form>
        </div>
    )
}

export default AddTable