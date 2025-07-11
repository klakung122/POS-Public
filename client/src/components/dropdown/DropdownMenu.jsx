const API_BASE = import.meta.env.VITE_API_BASE;
import './DropdownMenu.css'
import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";
import { useLocation } from 'react-router-dom';

function DropdownMenu({ refreshKey, onEdit, searchTerm }) {
    const [openCategories, setOpenCategories] = useState({});
    const [menuData, setMenuData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const location = useLocation();

    useEffect(() => {
        const fetchMenus = async () => {
            try {
                setIsLoading(true);
                const res = await axios.get(`${API_BASE}/api/menus`);
                setMenuData(res.data);
            } catch (err) {
                console.error('Error fetching menus:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchMenus();
    }, [refreshKey]);

    const toggleCategory = (catId) => {
        setOpenCategories(prev => ({
            ...prev,
            [catId]: !prev[catId]
        }));
    };

    const handleToggle = async (id) => {
        const updated = [...menuData];
        const index = updated.findIndex(m => m.id === id);
        if (index === -1) return;

        const newStatus = updated[index].is_active === 1 ? 0 : 1;
        updated[index].is_active = newStatus;
        setMenuData(updated);

        try {
            await axios.patch(`${API_BASE}/api/menus/${id}/toggle`, {
                is_active: newStatus,
            });
        } catch (err) {
            console.error('Error updating menu:', err);
        }
    };

    // กรองเมนูตามคำค้นหา (ถ้ามี)
    const filteredMenus = searchTerm
        ? menuData.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : menuData;

    // จัดกลุ่มเมนูตาม category_id พร้อมชื่อและ sort_order
    const groupedByCategory = filteredMenus.reduce((acc, item) => {
        const existingGroup = acc.find(g => g.category_id === item.category_id);
        if (existingGroup) {
            existingGroup.menus.push(item);
        } else {
            acc.push({
                category_id: item.category_id,
                category_name: item.category_name,
                sort_order: item.sort_order,
                menus: [item]
            });
        }
        return acc;
    }, []);

    // เรียงตาม sort_order
    const sortedCategories = [...groupedByCategory].sort((a, b) => a.sort_order - b.sort_order);

    return (
        <div className='menudropdown-con no-select'>
            {isLoading ? (
                <div className="loading-message">กำลังโหลดข้อมูล...</div>
            ) : groupedByCategory.length === 0 ? (
                <div className="no-data-message">
                    <div className="line" />
                    <span>{searchTerm ? 'ไม่พบเมนูที่ค้นหา' : 'ยังไม่มีข้อมูลเมนู'}</span>
                </div>
            ) : (
                sortedCategories.map(cat => (
                    <div className='menu' key={cat.category_id}>
                        <div onClick={() => toggleCategory(cat.category_id)} className='menutitle'>
                            <span className='arrow'>
                                {openCategories[cat.category_id]
                                    ? <FaCaretUp className='me-i' />
                                    : <FaCaretDown className='me-i' />}
                            </span>
                            <span>{cat.category_name}</span>
                        </div>

                        {openCategories[cat.category_id] && (
                            <div className='menuitems'>
                                {cat.menus.length === 0 ? (
                                    <div className="no-items">ไม่มีเมนูในหมวดนี้</div>
                                ) : (
                                    <table className="menutable">
                                        <tbody>
                                            {cat.menus.map(item => (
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
                                )}
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    )
}

export default DropdownMenu