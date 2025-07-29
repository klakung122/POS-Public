const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaPlus, FaPen, FaTrash } from 'react-icons/fa'
import { RxDragHandleDots2 } from "react-icons/rx";
import AddCatagory from './AddCatagory';
import { ReactSortable } from 'react-sortablejs';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function CatagoryContent() {
    const [editingCategory, setEditingCategory] = useState(null);
    const [isAdding, setIsAdding] = useState(false);
    const [categories, setCategories] = useState([]);

    const fetchCategories = async () => {
        const res = await axios.get(`${API_BASE}/api/categories`);
        setCategories(res.data);
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSaveOrder = async () => {
        const orderedIds = categories.map(cat => cat.id);

        try {
            await axios.put(`${API_BASE}/api/categories/sort`, { order: orderedIds });

            await alertSwal('บันทึกลำดับแล้ว', '', 'success');
            fetchCategories();
        } catch (err) {
            console.error('❌ Sort save error:', err);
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

            <ModalWrapper isOpen={isAdding || editingCategory} onClose={() => setIsAdding(false)}>
                <AddCatagory
                    onBack={() => {
                        setIsAdding(false);
                        setEditingCategory(null);
                        fetchCategories();
                    }}
                    editId={editingCategory?.id}
                    defaultName={editingCategory?.name || ''}
                />
            </ModalWrapper>
        </>
    );
}

function Catagory({ categories, setCategories, onDelete, onEdit }) {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setIsLoading(true);
                const res = await axios.get(`${API_BASE}/api/categories`);
                setCategories(res.data);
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
            await axios.delete(`${API_BASE}/api/categories/${id}`);
            onDelete();
        } catch (err) {
            const errorMsg = err.response?.data?.error || '';
            await alertSwal('เกิดข้อผิดพลาด', errorMsg, 'error');
            console.error('❌ ลบหมวดหมู่ล้มเหลว:', err);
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