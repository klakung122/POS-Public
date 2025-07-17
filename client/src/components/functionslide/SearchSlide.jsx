import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa';
import './SearchSlide.css'

function SearchSlide({ onSearchChange }) {
    const [showInput, setShowInput] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const handleChange = (e) => {
        // รับแค่ตัวเลข
        const value = e.target.value.replace(/\D/g, '');
        setInputValue(value);
        onSearchChange(value);
    };

    return (
        <div className="search-container">
            {!showInput ? (
                <button className="btn-sh" type='button' onClick={() => setShowInput(true)}>
                    <FaSearch />
                </button>
            ) : (
                <input
                    className="search-input"
                    type="text"
                    placeholder="ค้นหา..."
                    value={inputValue}
                    onChange={handleChange}
                    onBlur={() => setShowInput(false)}
                    autoFocus
                />
            )}
        </div>
    )
}

export default SearchSlide