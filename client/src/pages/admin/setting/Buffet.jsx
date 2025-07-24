const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { FaTrash, FaPen, FaPlus } from 'react-icons/fa';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import PopupBuffet from './PopupBuffet';
import axios from 'axios';

function Buffet() {
    const [isAdding, setIsAdding] = useState(false);
    const [enabled, setEnabled] = useState(false);
    const [buffets, setBuffets] = useState([]);
    const [reload, setReload] = useState(0);
    const [editingBuffet, setEditingBuffet] = useState(null);

    const handleSaved = () => setReload(reload => reload + 1);

    useEffect(() => {
        axios.get(`${API_BASE}/api/buffets`)
            .then(res => setBuffets(res.data))
            .catch(() => setBuffets([]));
    }, [reload]);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/buffet`)
            .then(res => setEnabled(res.data.status === 1));
    }, []);

    const handleToggle = async () => {
        const newStatus = enabled ? 0 : 1;
        try {
            await axios.post(`${API_BASE}/api/settings/buffet`, { status: newStatus });
            setEnabled(!enabled);
        } catch (e) {
            await alertSwal("เกิดข้อผิดพลาด!", "กรุณาลองใหม่อีกครั้ง", "error");
        }
    };

    const handleDelete = async (id) => {
        const result = await confirmSwal("ยืนยันลบหัวบุฟเฟต์?", "รายการอาหารที่อยู่ในโปรจะถูกลบด้วย", "warning");
        if (result.isConfirmed) {
            try {
                await axios.delete(`${API_BASE}/api/buffets/${id}`);
                alertSwal("ลบสำเร็จ!", "", "success");
                // reload list
                handleSaved();
            } catch (err) {
                alertSwal("ลบไม่สำเร็จ", "", "error");
            }
        }
    };

    const handleEdit = async (buffet) => {
        // ดึงข้อมูล menu_ids ของโปรนี้
        const res = await axios.get(`${API_BASE}/api/buffets/${buffet.id}`);
        setEditingBuffet({
            ...buffet,
            menu_ids: res.data.menu_ids // [1,4,7,...]
        });
        setIsAdding(true);
    };

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>บุฟเฟ่ต์</span>
                    {enabled && (
                        <div className="btn-con">
                            <button className='btn-ps' onClick={() => {
                                setEditingBuffet(null);
                                setIsAdding(true);
                            }}>
                                <FaPlus />เพิ่มหัวบุฟเฟ่ต์
                            </button>
                        </div>
                    )}
                </div>
                <span className='switch-bff'>
                    เปิด/ปิด โหมดบุฟเฟต์
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={enabled}
                            onChange={handleToggle}
                        />
                        <span className="slider"></span>
                    </label>
                </span>
                {enabled && (
                    <table className="area-table">
                        <thead>
                            <tr>
                                <th>ชื่อหัวบุฟเฟต์</th>
                                <th>ราคา</th>
                                <th>จำนวนรายการอาหาร</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {buffets.length === 0 ? (
                                <tr>
                                    <td colSpan={4}>
                                        <div className="no-data-message">
                                            <span>
                                                ไม่มีขอมูลหัวบุฟเฟต์
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : buffets.map(bff => (
                                <tr key={bff.id}>
                                    <td>
                                        <span>{bff.name}</span>
                                    </td>
                                    <td>
                                        <span>{parseFloat(bff.price).toLocaleString()}</span>
                                    </td>
                                    <td>{bff.menu_count}</td>
                                    <td className='btn-con'>
                                        <button type="button" className='btn-pen'
                                            onClick={() => handleEdit(bff)}>
                                            <FaPen />
                                        </button>
                                        <div className="line-hi"></div>
                                        <button
                                            type="button"
                                            className="btn-de"
                                            onClick={() => handleDelete(bff.id)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <ModalWrapper isOpen={isAdding} onClose={() => setIsAdding(false)}>
                <PopupBuffet
                    onBack={() => setIsAdding(false)}
                    onSaved={handleSaved}
                    editData={editingBuffet}
                />
            </ModalWrapper>
        </>
    )
}

export default Buffet