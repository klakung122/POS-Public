const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState } from 'react'
import { FaAngleLeft } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import axios from 'axios';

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

            const method = editId ? 'put' : 'post'; // axios ใช้ตัวเล็ก!

            await axios({
                url,
                method,
                data: { name },
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            await alertSwal(
                editId ? 'แก้ไขสำเร็จ' : 'เพิ่มหมวดหมู่สำเร็จ',
                '',
                'success'
            );
            setName('');
            onBack();
        } catch (err) {
            console.error(err);
            await alertSwal('เกิดข้อผิดพลาด', '', 'error');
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