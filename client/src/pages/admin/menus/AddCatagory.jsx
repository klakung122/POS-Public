const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState } from 'react'
import { FaAngleLeft } from "react-icons/fa";

function AddCatagory({ onBack, editId = null, defaultName = '' }) {
    const [nameError, setNameError] = useState(false);
    const [name, setName] = useState(defaultName);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setNameError(true);
            return;
        } else {
            setNameError(false);
        }

        try {
            const url = editId
                ? `${API_BASE}/api/categories/${editId}`
                : `${API_BASE}/api/categories`;

            const method = editId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name }),
            });

            if (res.ok) {
                alert(editId ? 'แก้ไขสำเร็จ' : 'เพิ่มหมวดหมู่สำเร็จ');
                setName('');
                onBack(); // ปิด popup
            } else {
                alert('เกิดข้อผิดพลาด');
            }
        } catch (err) {
            console.error(err);
            alert('การเชื่อมต่อผิดพลาด');
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                {editId ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่'}
            </span>
            <form onSubmit={handleSubmit}>
                <label>ชื่อหมวดหมู่</label>
                <input
                    className={`input ${nameError ? 'input-error' : ''}`}
                    type="text"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (nameError) setNameError(false);
                    }}
                />
                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    );
}

export default AddCatagory