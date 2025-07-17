import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa';
import './SearchSlide.css'

function SearchSlide({ onSearchChange }) {
    const [showInput, setShowInput] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const handleChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        setInputValue(value);
        // ถ้ามีเลขหลัง 0 เช่น 1607250xxxx ส่งไป parent ได้เลย
        if (value.length > 7) {
            onSearchChange(value);
        } else if (value.length === 0) {
            onSearchChange('');
        }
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