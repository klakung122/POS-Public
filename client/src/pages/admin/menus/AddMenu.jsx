import React, { useState } from 'react'
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";

function AddMenu({ onBack }) {
    const [showPopup, setShowPopup] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const categories = [
        'เมนูประจำร้าน',
        'เมนูประจำฤดูกาล',
        'ขนมหวาน',
    ];

    return (
        <div className='add'>
            <span className='sub-head'><button type="button" onClick={onBack} ><FaAngleLeft /></button>เพิ่มหมวดหมู่</span>
            <form action="">
                <label>ชื่อเมนู</label>
                <input className='input' type="text" />

                <label>หมวดหมู่ที่เลือก: <strong>{selectedCategory || 'ยังไม่ได้เลือก'}</strong></label>
                <button className='btn-catagory' type='button' onClick={() => setShowPopup(true)}>
                    <span>เลือกหมวดหมู่</span>
                    <FaAngleRight />
                </button>

                {showPopup && (
                    <div className="popup-overlay">
                        <div className="popup-content">
                            <div className="popup-catagory">
                                <span className='sub-head'>เลือกหมวดหมู่</span>
                                {categories.map((cat, index) => (
                                    <label key={index} className="radio-row no-select">
                                        <input className='radio-input'
                                            type="radio"
                                            name="category"
                                            value={cat}
                                            checked={selectedCategory === cat}
                                            onChange={() => setSelectedCategory(cat)}
                                        />
                                        {cat}
                                    </label>
                                ))}
                                <button className='btn-el' onClick={() => setShowPopup(false)}>ตกลง</button>
                            </div>
                        </div>
                    </div>
                )
                }

                <label>ราคา</label>
                <input className='input' type="number" />
                <button className='btn-el' type="submit">บันทึก</button>
            </form >
        </div >
    )
}

export default AddMenu