import React from 'react'
import './Keypad.css'
import { FaDeleteLeft } from "react-icons/fa6";

function Keypad({ value, onChange }) {
    const handleClick = (num) => {
        onChange(value + num);
    };

    const handleDelete = () => {
        onChange(value.slice(0, -1));
    };

    return (
        <>
            <div className="keypad-container">
                <input type="text" value={value} readOnly className="display" />
                <div className="keypad">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                        <button type='button' key={num} onClick={() => handleClick(num)}>{num}</button>
                    ))}
                    <div></div>
                    <button type='button' onClick={() => handleClick('0')}>0</button>
                    <button type='button' onClick={handleDelete} className="delete"><FaDeleteLeft /></button>
                </div>
            </div>
        </>
    )
}

export default Keypad