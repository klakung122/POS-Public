import React, { useState } from 'react'
import { BsThreeDotsVertical } from 'react-icons/bs';

function HistoryDateSlide({ onDateChange }) {
    const [showInput, setShowInput] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const handleChange = (e) => {
        const value = e.target.value;
        setInputValue(value);
        onDateChange(value);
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

export default HistoryDateSlide