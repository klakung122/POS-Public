const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";

function AddMenu({ onBack }) {
    const [showPopupCatagory, setShowPopupCatagory] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetch(`${API_BASE}/api/categories`)
            .then(res => res.json())
            .then(data => setCategories(data));
    }, []);

    const [showPopupChoice, setShowPopupChoice] = useState(false);
    const [selectedChoiceGroups, setSelectedChoiceGroups] = useState([]);
    const choiceGroups = useMemo(() => [
        { label: 'ตัวเลือกเนื้อสัตว์', items: ['เนื้อไก่', 'ทะเล'] },
        { label: 'ตัวเลือกเพิ่มเติม', items: ['ไข่ขาว', 'ไข่เขียว'] }
    ], []);

    const handleChoiceGroupChange = useCallback((selected) => {
        setSelectedChoiceGroups(selected);
    }, []);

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
                                {categories.map((cat) => (
                                    <label key={cat.id}>
                                        <input
                                            type="radio"
                                            name="category"
                                            value={cat.id}
                                            checked={selectedCategory === cat.id}
                                            onChange={() => setSelectedCategory(cat.id)}
                                        />
                                        {cat.name}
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
                <label>กลุ่มตัวเลือกที่เลือก:</label>
                <ul>
                    {selectedChoiceGroups.map((group, i) => (
                        <li key={i}>
                            <strong>{group.group}</strong>
                            <ul>
                                {group.items.map((item, j) => (
                                    <li key={j}>• {item}</li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
                {showPopupChoice && (
                    <div className="popup-overlay">
                        <div className="popup-content">
                            <div className="popup-catagory">
                                <span className='sub-head'>เลือกตัวเลือก</span>
                                <OptionGroup
                                    groups={choiceGroups}
                                    onChange={handleChoiceGroupChange}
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

function OptionGroup({ groups, onChange }) {
    const [selectedGroups, setSelectedGroups] = useState({});

    const toggleGroup = (label) => {
        setSelectedGroups(prev => ({
            ...prev,
            [label]: !prev[label]
        }));
    };

    useEffect(() => {
        const selected = groups
            .filter(g => selectedGroups[g.label])
            .map(g => ({ group: g.label, items: g.items }));

        onChange(selected);
    }, [selectedGroups, groups, onChange]);

    return (
        <>
            {groups.map((group, index) => (
                <div key={index}>
                    <label className="radio-row no-select">
                        <input
                            type="checkbox"
                            checked={!!selectedGroups[group.label]}
                            onChange={() => toggleGroup(group.label)}
                        />
                        {group.label}
                    </label>

                    {selectedGroups[group.label] && (
                        <ul className="choice-ul">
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