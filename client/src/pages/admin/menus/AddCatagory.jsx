import React, { useState } from 'react'
import { FaAngleLeft } from "react-icons/fa";

function AddCatagory({ onBack, editId = null, defaultName = '' }) {
    const [name, setName] = useState(defaultName);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        try {
            const url = editId
                ? `http://localhost:5000/api/categories/${editId}`
                : 'http://localhost:5000/api/categories';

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
                    className='input'
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    );
}

export default AddCatagory