import React, { useState } from 'react'
import { FaAngleLeft } from "react-icons/fa";

function AddCatagory({ onBack }) {
    const [name, setName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        try {
            const res = await fetch('http://localhost:5000/api/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name }),
            });

            if (res.ok) {
                alert('เพิ่มหมวดหมู่สำเร็จ');
                setName('');
                onBack(); // กลับหน้าหลักหรือหน้าก่อนหน้า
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
            <span className='sub-head'><button type="button" onClick={onBack} ><FaAngleLeft /></button>เพิ่มหมวดหมู่</span>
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
    )
}

export default AddCatagory