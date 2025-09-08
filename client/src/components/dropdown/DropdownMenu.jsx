const API_BASE = import.meta.env.VITE_API_BASE;
import './DropdownMenu.css'
import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";
import { useLocation } from 'react-router-dom';

function DropdownMenu({ refreshKey, onEdit, searchTerm }) {
    const [openCategories, setOpenCategories] = useState({});
    const [categories, setCategories] = useState([]);   // ← ลำดับหมวดจาก /api/categories
    const [menus, setMenus] = useState([]);             // ← เมนูจาก /api/menus
    const [isLoading, setIsLoading] = useState(true);
    const location = useLocation();

    useEffect(() => {
        const fetchAll = async () => {
            try {
                setIsLoading(true);
                const [catRes, menuRes] = await Promise.all([
                    axios.get(`${API_BASE}/api/categories`),
                    axios.get(`${API_BASE}/api/menus`)
                ]);

                // categories ฝั่งนี้ควรเป็นลำดับตาม sort_order อยู่แล้ว (จากหน้า CatagoryContent)
                // ถ้า backend ไม่การันตีลำดับ จะ sort เพิ่มให้ด้วย
                const cats = [...catRes.data].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                setCategories(cats);
                setMenus(menuRes.data);
            } catch (err) {
                console.error('Error fetching categories/menus:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAll();
    }, [refreshKey]);

    const toggleCategory = (catId) => {
        setOpenCategories(prev => ({
            ...prev,
            [catId]: !prev[catId]
        }));
    };

    const handleToggle = async (id) => {
        // optimistic update
        setMenus(prev => {
            const updated = [...prev];
            const idx = updated.findIndex(m => m.id === id);
            if (idx === -1) return prev;
            updated[idx] = { ...updated[idx], is_active: updated[idx].is_active === 1 ? 0 : 1 };
            return updated;
        });

        try {
            const target = menus.find(m => m.id === id);
            const newStatus = target?.is_active === 1 ? 0 : 1; // note: target ยังเป็นค่าเก่า ถ้าอยากชัวร์ดึงจาก state ใหม่
            await axios.patch(`${API_BASE}/api/menus/${id}/toggle`, { is_active: newStatus });
        } catch (err) {
            console.error('Error updating menu:', err);
            // ถ้าอยาก rollback state ให้ refetch อีกครั้งก็ได้
        }
    };

    // ── Filter ด้วย searchTerm แต่ “ไม่ยุ่งกับลำดับหมวด” ─────────────────────────────
    const filteredMenus = searchTerm
        ? menus.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        : menus;

    // ทำ map ของเมนูตาม category_id
    const menusByCatId = new Map();
    for (const cat of categories) menusByCatId.set(cat.id, []);
    for (const m of filteredMenus) {
        if (!menusByCatId.has(m.category_id)) menusByCatId.set(m.category_id, []);
        menusByCatId.get(m.category_id).push(m);
    }

    const visibleCategories = categories.filter(cat => (menusByCatId.get(cat.id) || []).length > 0);

    return (
        <div className='menudropdown-con no-select'>
            {isLoading ? (
                <div className="loading-message">กำลังโหลดข้อมูล...</div>
            ) : visibleCategories.length === 0 ? (
                <div className="no-data-message">
                    <div className="line" />
                    <span>{searchTerm ? 'ไม่พบเมนูที่ค้นหา' : 'ยังไม่มีข้อมูลเมนู'}</span>
                </div>
            ) : (
                visibleCategories.map(cat => {
                    const items = menusByCatId.get(cat.id) || [];
                    return (
                        <div className='menu' key={cat.id}>
                            <div onClick={() => toggleCategory(cat.id)} className='menutitle'>
                                <span className='arrow'>
                                    {openCategories[cat.id]
                                        ? <FaCaretUp className='me-i' />
                                        : <FaCaretDown className='me-i' />}
                                </span>
                                <span>{cat.name}</span>
                            </div>

                            {openCategories[cat.id] && (
                                <div className='menuitems'>
                                    <table className="menutable">
                                        <tbody>
                                            {items.map(item => (
                                                <tr key={item.id}>
                                                    <td>
                                                        <img
                                                            src={item.image_url
                                                                ? `${API_BASE}/uploads/${item.image_url}`
                                                                : `${API_BASE}/uploads/noimage.jpeg`}
                                                            alt={item.name}
                                                        />
                                                        {item.name}
                                                    </td>
                                                    <td>{item.price}฿</td>
                                                    <td>
                                                        <label className="switch">
                                                            <input
                                                                type="checkbox"
                                                                checked={item.is_active === 1}
                                                                onChange={() => handleToggle(item.id)}
                                                            />
                                                            <span className="slider"></span>
                                                        </label>
                                                    </td>
                                                    <td>
                                                        {location.pathname === '/admin/menus' && (
                                                            <FaAngleRight className='me-i' onClick={() => onEdit(item)} />
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
}

export default DropdownMenu;