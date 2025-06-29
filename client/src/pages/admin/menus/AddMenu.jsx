import React, { useState } from 'react'
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";

function AddMenu({ onBack }) {
    const [showPopupCatagory, setShowPopupCatagory] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const categories = [
        'เมนูประจำร้าน',
        'เมนูประจำฤดูกาล',
        'ขนมหวาน',
    ];

    const [showPopupChoice, setShowPopupChoice] = useState(false);


    return (
        <div className='add'>
            <span className='sub-head'><button type="button" onClick={onBack} ><FaAngleLeft /></button>เพิ่มหมวดหมู่</span>
            <form action="">
                <label>ชื่อเมนู</label>
                <input className='input' type="text" />

                <label>หมวดหมู่ที่เลือก: <strong>{selectedCategory || 'ยังไม่ได้เลือก'}</strong></label>
                <button className='btn-input' type='button' onClick={() => setShowPopupCatagory(true)}>
                    <span>เลือกหมวดหมู่</span>
                    <FaAngleRight />
                </button>

                {showPopupCatagory && (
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
                                <button className='btn-el' onClick={() => setShowPopupCatagory(false)}>ตกลง</button>
                            </div>
                        </div>
                    </div>
                )
                }

                <label>ราคา</label>
                <input className='input' type="number" />
                <label>ตัวเลือก</label>
                <button className='btn-input' type='button' onClick={() => setShowPopupChoice(true)} >เพิ่มตัวเลือก</button>
                {showPopupChoice && (
                    <div className="popup-overlay">
                        <div className="popup-content">
                            <div className="popup-catagory">
                                <span className='sub-head'>เลือกตัวเลือก</span>
                                <OptionGroup
                                    groups={[
                                        { label: 'ตัวเลือกเนื้อสัตว์', items: ['เนื้อไก่', 'ทะเล'] },
                                        { label: 'ตัวเลือกเพิ่มเติม', items: ['ไข่ขาว', 'ไข่เขียว'] }
                                    ]}
                                />
                                <button className='btn-el' onClick={() => setShowPopupChoice(false)}>ตกลง</button>
                            </div>
                        </div>
                    </div>
                )
                }

                <label>คำอธิบาย(ถ้ามี)</label>
                <input type="text" className='input' />
                <button className='btn-el' type="submit">บันทึก</button>
            </form >
        </div >
    )
}

function OptionGroup({ groups }) {
    const [checkedGroups, setCheckedGroups] = useState(
        groups.reduce((acc, group) => {
            acc[group.label] = true;
            return acc;
        }, {})
    );

    const toggleGroup = (label) => {
        setCheckedGroups(prev => ({
            ...prev,
            [label]: !prev[label]
        }));
    };

    return (
        <>
            {groups.map((group, index) => (
                <div key={index}>
                    <label className='radio-row no-select'>
                        <input
                            type="checkbox"
                            checked={checkedGroups[group.label]}
                            onChange={() => toggleGroup(group.label)}
                        />
                        {group.label}
                    </label>

                    {checkedGroups[group.label] && (
                        <ul className='choice-ul'>
                            {group.items.map((item, i) => (
                                <li key={i}>• {item}</li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </>
    );
}

export default AddMenu