const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react';
import { FaAngleLeft, FaPlus, FaMinus } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import axios from 'axios';

function PopupBuffet({ onBack, customerCount = 0, onConfirm }) {
    const [buffetList, setBuffetList] = useState([]);
    const [selected, setSelected] = useState([]); // [{buffet_id, name, price}]

    useEffect(() => {
        axios.get(`${API_BASE}/api/buffets`)
            .then(res => setBuffetList(res.data));
    }, []);

    // เพิ่ม buffet
    const handleAdd = (bf) => {
        if (selected.some(x => x.buffet_id === bf.id)) return;
        setSelected([...selected, { buffet_id: bf.id, name: bf.name, price: bf.price }]);
    };

    // ลบ buffet
    const handleRemove = (bf) => {
        setSelected(selected.filter(x => x.buffet_id !== bf.buffet_id));
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                เลือกหัวบุฟเฟ่ต์
            </span>
            <div className="bffselect-con">
                <div className="bffselect">
                    <span className='sub-sub-head'>หัวบุฟเฟ่ต์ที่เลือก</span>
                    {selected.length === 0
                        ? <div style={{ color: "#aaa", padding: 16 }}>ยังไม่ได้เลือก</div>
                        : selected.map(bf => (
                            <div className="bff" key={bf.buffet_id}>
                                <span>{bf.name} : {bf.price} /คน</span>
                                <FaMinus className='bff-i-add' onClick={() => handleRemove(bf)} />
                            </div>
                        ))
                    }
                    <div style={{ color: "#888", marginTop: 8 }}>
                        รวม: {customerCount} คน
                    </div>
                </div>
                <div className="bffadd">
                    <span className='sub-sub-head'>หัวบุฟเฟ่ต์ที่มี</span>
                    {buffetList.filter(bf => !selected.some(x => x.buffet_id === bf.id)).map(bf => (
                        <div className="bff" key={bf.id}>
                            <span>{bf.name} : {bf.price} /คน</span>
                            <FaPlus className='bff-i-add' onClick={() => handleAdd(bf)} />
                        </div>
                    ))}
                </div>
            </div>
            <button
                type="button"
                className='btn-el'
                disabled={selected.length === 0}
                onClick={() => {
                    const result = selected.map(bf => ({
                        buffet_id: bf.buffet_id,
                        quantity: customerCount
                    }));
                    onConfirm(result);
                }}
            >บันทึก</button>
        </div>
    )
}

export default PopupBuffet