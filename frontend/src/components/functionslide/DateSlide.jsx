import React, { useState } from 'react'
import { BsThreeDotsVertical } from 'react-icons/bs';

function DateSlide({ onDateChange }) {
    const [showInput, setShowInput] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const handleChange = (e) => {
        let value = e.target.value.replace(/\D/g, ''); // filter เฉพาะตัวเลข
        if (value.length > 6) value = value.slice(0, 6);
        setInputValue(value);
        if (value.length === 6) onDateChange(value); // ส่งเมื่อครบ 6 หลัก
        else if (value.length === 0) onDateChange(''); // ถ้าลบหมด
    };

    return (
        <div className="search-container">
            {!showInput ? (
                <button className="btn-edit" type='button' onClick={() => setShowInput(true)}>
                    <BsThreeDotsVertical />
                </button>
            ) : (
                <input
                    className="search-input"
                    type="text"
                    placeholder="เลขวันเดือนปี เช่น 140724"
                    value={inputValue}
                    onChange={handleChange}
                    onBlur={() => setShowInput(false)}
                    maxLength={6}
                    autoFocus
                />
            )}
        </div>
    )
}

export default DateSlide