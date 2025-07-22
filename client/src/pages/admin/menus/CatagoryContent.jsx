const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaPlus, FaPen, FaTrash } from 'react-icons/fa'
import { RxDragHandleDots2 } from "react-icons/rx";
import AddCatagory from './AddCatagory';
import { ReactSortable } from 'react-sortablejs';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';

function CatagoryContent() {
    const [editingCategory, setEditingCategory] = useState(null);
    const [isAdding, setIsAdding] = useState(false);
    const [categories, setCategories] = useState([]);

    const fetchCategories = async () => {
        const res = await fetch(`${API_BASE}/api/categories`);
        const data = await res.json();
        setCategories(data);
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSaveOrder = async () => {
        const orderedIds = categories.map(cat => cat.id);

        try {
            await fetch(`${API_BASE}/api/categories/sort`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ order: orderedIds }),
            });

            await alertSwal('บันทึกลำดับแล้ว', '', 'success');
            fetchCategories(); // รีโหลดใหม่จาก DB
        } catch (err) {
            console.error('❌ Sort save error:', err);
            // อยากใส่ alertSwal error ด้วยก็ได้:
            // await alertSwal('เกิดข้อผิดพลาด', '', 'error');
        }
    };

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>หมวดหมู่</span>
                    <div className="btn-con">
                        <button className='btn-ad no-select' onClick={() => setIsAdding(true)}>
                            <FaPlus />เพิ่มหมวดหมู่
                        </button>
                        <button className='btn-se no-select' onClick={handleSaveOrder}>บันทึก</button>
                    </div>
                </div>

                <Catagory
                    categories={categories}
                    setCategories={setCategories}
                    onDelete={fetchCategories}
                    onEdit={(cat) => setEditingCategory(cat)}
                />
            </div>

            {(isAdding || editingCategory) && (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <AddCatagory
                            onBack={() => {
                                setIsAdding(false);
                                setEditingCategory(null);
                                fetchCategories();
                            }}
                            editId={editingCategory?.id}
                            defaultName={editingCategory?.name || ''}
                        />
                    </div>
                </div>
            )}
        </>
    );
}

function Catagory({ categories, setCategories, onDelete, onEdit }) {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setIsLoading(true);
                const res = await fetch(`${API_BASE}/api/categories`);
                const data = await res.json();
                setCategories(data);
            } catch (err) {
                console.error('❌ โหลดหมวดหมู่ล้มเหลว:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const handleDelete = async (id) => {
        const result = await confirmSwal({
            title: 'ลบหมวดหมู่?',
            text: 'คุณแน่ใจหรือไม่ว่าต้องการลบหมวดหมู่นี้?',
            icon: 'warning',
            confirmText: 'ลบเลย',
            cancelText: 'ยกเลิก',
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`${API_BASE}/api/categories/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                const data = await res.json();
                await alertSwal('เกิดข้อผิดพลาด', data.error || '', 'error');
                return;
            }

            onDelete();
        } catch (err) {
            console.error('❌ ลบหมวดหมู่ล้มเหลว:', err);
            await alertSwal('เชื่อมต่อกับเซิร์ฟเวอร์ไม่สำเร็จ', '', 'error');
        }
    };

    return (
        <>
            <div className="title no-select">
                <span>แตะค้างที่ไอคอน <RxDragHandleDots2 className='i-cat' /> บนกล่องเพื่อสลับตำแหน่ง</span>
            </div>
            {isLoading ? (
                <div className="loading-message">กำลังโหลดข้อมูล...</div>
            ) : categories.length === 0 ? (
                <div className="no-data-message">
                    <div className="line" />
                    <span>ยังไม่มีหมวดหมู่</span>
                </div>
            ) : (
                <ReactSortable
                    tag="div"
                    className="cat-con"
                    list={categories}
                    setList={setCategories}
                >
                    {categories.map(cat => (
                        <div className="cat" key={cat.id} data-id={cat.id.toString()}>
                            <RxDragHandleDots2 className='i-cat' />
                            <span className='cat-name no-select'>{cat.name}</span>
                            <div className="btn-con">
                                <button className='btn-pen' onClick={() => onEdit(cat)}><FaPen /></button>
                                <div className="line-hi"></div>
                                <button className='btn-de' onClick={() => handleDelete(cat.id)}>
                                    <FaTrash />
                                </button>
                            </div>
                        </div>
                    ))}
                </ReactSortable>
            )}
        </>
    );
}

export default CatagoryContent