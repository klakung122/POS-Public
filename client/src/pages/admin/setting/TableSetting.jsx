const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css'
import React, { useState, useEffect } from 'react'
import { FaTrash, FaPen, FaPlus } from 'react-icons/fa';
import AddTable from './AddTable';

function TableSetting() {
    const [isAdding, setIsAdding] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [areas, setAreas] = useState([]);
    const [editingArea, setEditingArea] = useState(null);

    const handleBack = () => {
        setIsAdding(false);
        setEditingArea(null);
        setRefreshKey(prev => prev + 1);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/areas`);
                const data = await res.json();
                setAreas(data);
            } catch (err) {
                console.error(err);
                alert('โหลดข้อมูลพื้นที่ไม่สำเร็จ');
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [refreshKey]);

    const handleDelete = async (id) => {
        if (!confirm('ยืนยันลบพื้นที่นี้?')) return;

        try {
            const res = await fetch(`${API_BASE}/api/areas/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                setAreas(prev => prev.filter(a => a.id !== id));
                alert('ลบสำเร็จ');
            } else {
                alert('ลบไม่สำเร็จ');
            }
        } catch (err) {
            console.error(err);
            alert('เกิดข้อผิดพลาด');
        }
    };

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>จัดการโต๊ะ</span>
                    <div className="btn-con">
                        <button className='btn-ps' onClick={() => {
                            setIsAdding(true);
                        }}>
                            <FaPlus />เพิ่มพื้นที่ใหม่
                        </button>
                    </div>
                </div>
                <div className="title no-select">
                    <span>กรณีมีมากกว่า 1 โซนแนะนำให้กรอกรหัสโต๊ะ</span>
                </div>

                {isLoading ? (
                    <div className='loading-message'>กำลังโหลดข้อมูล...</div>
                ) : (
                    <table className="area-table">
                        <thead>
                            <tr>
                                <th>ชื่อพื้นที่</th>
                                <th>จำนวนโต๊ะ</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {areas.length === 0 ? (
                                <tr>
                                    <td colSpan="3">
                                        <div className="no-data-message">
                                            <span>ยังไม่มีข้อมูล</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                areas.map(area => (
                                    <tr key={area.id}>
                                        <td>
                                            <button type="button" className='btn-pen' onClick={() => setEditingArea(area)}>
                                                <span>{area.name}</span>
                                                <FaPen />
                                            </button>
                                        </td>
                                        <td>{area.table_count}</td>
                                        <td>
                                            <button type="button" className="btn-de" onClick={() => handleDelete(area.id)}>
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {(isAdding || editingArea) && (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <AddTable
                            onBack={handleBack}
                            area={editingArea}
                        />
                    </div>
                </div>
            )}

        </>
    )
}

export default TableSetting