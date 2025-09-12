const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaAngleLeft, FaPlus } from "react-icons/fa";


function AddLang({ onBack, onSelect }) {
    const [langs, setLangs] = useState([]);
    const [selected, setSelected] = useState({});

    useEffect(() => {
        axios.get(`${API_BASE}/api/languages/inactive`)
            .then(res => {
                setLangs(res.data);
                // console.log(res.data)
            })
            .catch(err => console.error('โหลดภาษาใหม่ไม่สำเร็จ:', err));
    }, []);

    // handle select
    const handleCheck = (code) => {
        setSelected(prev => ({ ...prev, [code]: !prev[code] }));
    };

    // handle submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        const codes = Object.keys(selected).filter(code => selected[code]);
        await Promise.all(codes.map(code =>
            axios.patch(`${import.meta.env.VITE_API_BASE}/api/languages/${code}/activate`)
        ));
        // หลังสำเร็จ
        if (onSelect) onSelect();
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                เพิ่มภาษา
            </span>
            <form className='lang-form' onSubmit={handleSubmit}>
                {langs.length === 0 && <div>ไม่มีภาษาให้เพิ่ม</div>}
                {langs.map(lang => (
                    <label className="radio-row no-select" key={lang.code}>
                        <input
                            type="checkbox"
                            checked={!!selected[lang.code]}
                            onChange={() => handleCheck(lang.code)}
                        />
                        {lang.name}
                    </label>
                ))}
                <button type="submit" className='btn-el'>บันทึก</button>
            </form>
        </div>
    )
}

export default AddLang