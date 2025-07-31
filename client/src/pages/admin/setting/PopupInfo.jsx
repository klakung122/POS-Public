const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import { FaAngleLeft } from "react-icons/fa";
import axios from 'axios';

function PopupInfo({ onBack, field, value, onSaved }) {
    const [input, setInput] = useState(value || '');

    const handleSubmit = async (e) => {
        e.preventDefault();
        await axios.post(`${API_BASE}/api/settings/restaurant-info`, {
            field, value: input
        });
        onSaved(input);
    };

    const labelMap = {
        name: 'ชื่อร้าน',
        phone: 'เบอร์โทรศัพท์',
        company: 'ชื่อบริษัท',
        address: 'ที่อยู่',
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                ข้อมูลร้าน
            </span>
            <form onSubmit={handleSubmit}>
                <label>{labelMap[field]}</label>
                <input
                    className='input'
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                />
                <button type="submit" className='btn-el'>บันทึก</button>
            </form>
        </div>
    );
}

export default PopupInfo