const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft, FaPlus, FaTrash } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function AddRole({ role, onBack, onSuccess }) {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setName(role?.name || '');
    }, [role]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            await alertSwal('กรอกชื่อตำแหน่งด้วย', '', 'warning');
            return;
        }

        setLoading(true);
        try {
            if (role && role.id) {
                // Edit mode
                await axios.put(`${API_BASE}/api/roles/${role.id}`, { name });
            } else {
                // Add mode
                await axios.post(`${API_BASE}/api/roles`, { name });
            }
            await alertSwal('เพิ่มตำแหน่งสำเร็จ', '', 'success');
            onSuccess();
            onBack();
        } catch (err) {
            await alertSwal('เพิ่มตำแหน่งไม่สำเร็จ', '', 'error');
        }
        setLoading(false);
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                {role && role.id ? 'แก้ไขตำแหน่ง' : 'เพิ่มตำแหน่ง'}
            </span>
            <form onSubmit={handleSubmit}>
                <label>ชื่อตำแหน่ง</label>
                <input
                    type="text"
                    className="input"
                    value={name}
                    onChange={e => setName(e.target.value)}
                />
                <button type="submit" className='btn-el' disabled={loading}>
                    {loading ? 'กำลังบันทึก...' : 'บันทึก'}
                </button>
            </form>
        </div>
    );
}

export default AddRole