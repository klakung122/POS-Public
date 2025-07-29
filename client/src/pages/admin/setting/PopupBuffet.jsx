const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft, FaPlus, FaMinus } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function PopupBuffet({ onBack, onSaved, editData }) {
    const [showPopup, setShowPopup] = useState(false);
    const [buffetName, setBuffetName] = useState("");
    const [buffetPrice, setBuffetPrice] = useState("");
    const [selectedMenus, setSelectedMenus] = useState([]);

    useEffect(() => {
        if (editData) {
            setBuffetName(editData.name || "");
            setBuffetPrice(editData.price || "");

            // รองรับทั้ง object และ id array
            if (editData.menu_ids?.length > 0 && typeof editData.menu_ids[0] === "object") {
                setSelectedMenus(editData.menu_ids); // [{ menu_id, is_buffet_included }]
            } else {
                // fallback กรณีเป็น [1,2,3] → default รวมในบุฟเฟ่ต์ทั้งหมด
                const formatted = (editData.menu_ids || []).map(id => ({
                    menu_id: id,
                    is_buffet_included: 1
                }));
                setSelectedMenus(formatted);
            }
        } else {
            setBuffetName("");
            setBuffetPrice("");
            setSelectedMenus([]);
        }
    }, [editData]);

    const handleAddOrEditBuffet = async (e) => {
        e.preventDefault();

        if (!buffetName || !buffetPrice) {
            await alertSwal("กรุณากรอกชื่อและราคาบุฟเฟต์", "", "warning");
            return;
        }

        if (selectedMenus.length === 0) {
            await alertSwal("กรุณาเลือกรายการอาหารในบุฟเฟต์", "", "warning");
            return;
        }

        try {
            if (editData) {
                // ------- โหมดแก้ไข -------
                // 1. อัปเดตข้อมูลหัวบุฟเฟต์
                await axios.put(`${API_BASE}/api/buffets/${editData.id}`, {
                    name: buffetName,
                    price: buffetPrice,
                });

                // 2. อัปเดตรายการเมนู
                await axios.delete(`${API_BASE}/api/buffet-menu-items/${editData.id}`); // ลบเมนูเดิมทั้งหมด
                await axios.post(`${API_BASE}/api/buffet-menu-items`, {
                    items: selectedMenus.map((m) => ({
                        buffet_id: editData.id,
                        menu_id: m.menu_id,
                        is_buffet_included: m.is_buffet_included ?? 1,
                    })),
                });

                await alertSwal("บันทึกสำเร็จ!", "", "success");
            } else {
                // ------- โหมดเพิ่มใหม่ -------
                const buffetRes = await axios.post(`${API_BASE}/api/buffets`, {
                    name: buffetName,
                    price: buffetPrice,
                });

                const buffetId = buffetRes.data.id;

                await axios.post(`${API_BASE}/api/buffet-menu-items`, {
                    items: selectedMenus.map((m) => ({
                        buffet_id: buffetId,
                        menu_id: m.menu_id,
                        is_buffet_included: m.is_buffet_included ?? 1,
                    })),
                });

                await alertSwal("บันทึกสำเร็จ!", "", "success");
            }

            if (onSaved) onSaved();
            onBack();
        } catch (err) {
            await alertSwal("เกิดข้อผิดพลาด", "", "error");
        }
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                {editData ? "แก้ไขหัวบุฟเฟ่ต์" : "เพิ่มหัวบุฟเฟ่ต์"}
            </span>
            <form onSubmit={handleAddOrEditBuffet}>
                <label>ชื่อหัวบุฟเฟต์</label>
                <input
                    type="text"
                    className="input"
                    value={buffetName}
                    onChange={e => setBuffetName(e.target.value)}
                />

                <label>ราคา</label>
                <input
                    type="number"
                    className="input"
                    value={buffetPrice}
                    onChange={e => setBuffetPrice(e.target.value)}
                />

                <label>รายการอาหาร</label>
                <button
                    className='btn-input'
                    type='button'
                    onClick={() => setShowPopup(true)}
                >
                    เลือกรายการอาหาร ({selectedMenus.length} รายการ)
                </button>

                <button type="submit" className='btn-el'>
                    {editData ? "บันทึกการแก้ไข" : "บันทึก"}
                </button>

                <ModalWrapper isOpen={showPopup}>
                    <PopupMenu
                        onBack={() => setShowPopup(false)}
                        selectedMenus={selectedMenus}
                        setSelectedMenus={setSelectedMenus}
                    />
                </ModalWrapper>
            </form>
        </div>
    )
}

function PopupMenu({ onBack, selectedMenus, setSelectedMenus }) {
    const [categories, setCategories] = useState(['All']);
    const [activeCategory, setActiveCategory] = useState('All');
    const [menus, setMenus] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const isSearch = searchTerm.trim() !== '';
    const [pendingAddMenuId, setPendingAddMenuId] = useState(null);

    function addBuffetMenu(menuId, isBuffetIncluded) {
        // กันซ้ำ
        setSelectedMenus(prev =>
            prev.some(m => m.menu_id === menuId)
                ? prev
                : [...prev, { menu_id: menuId, is_buffet_included: isBuffetIncluded }]
        );
    }

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/categories`);
                const categoryNames = res.data.map(cat => cat.name);
                setCategories(['All', ...categoryNames]);
            } catch (err) {
                console.error('Error fetching categories:', err);
            }
        };

        fetchCategories();
    }, []);

    const filteredMenus = isSearch
        ? menus.filter(menu =>
            menu.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : menus.filter(menu =>
            activeCategory === 'All' ? true : menu.category_name === activeCategory
        );

    const noMenusAtAll = menus.length === 0;
    const noResults = isSearch && filteredMenus.length === 0;
    const noCategoryResults = !isSearch && filteredMenus.length === 0;

    useEffect(() => {
        const fetchMenus = async () => {
            const res = await axios.get(`${API_BASE}/api/menus`);
            setMenus(res.data);
        };
        fetchMenus();
    }, []);

    const handleSelectMenu = menuId => {
        if (selectedMenus.includes(menuId)) {
            setSelectedMenus(selectedMenus.filter(id => id !== menuId));
        } else {
            setSelectedMenus([...selectedMenus, menuId]);
        }
    };

    return (
        <div className='add-menus no-select'>
            <span className='sub-head'>
                รายการอาหาร
            </span>

            <div className="nav-select">
                {categories.map((cat) => (
                    <div
                        key={cat}
                        className={`nav-cat ${activeCategory === cat ? 'active-cat' : ''}`}
                        onClick={() => setActiveCategory(cat)}
                    >
                        <span>{cat}</span>
                        {activeCategory === cat && <div className="line-nav" />}
                    </div>
                ))}
            </div>

            <div className="menu-con added-menus">
                {selectedMenus.length === 0 ? (
                    <div className="no-data-message">
                        <div className="line" />
                        <span>ไม่มีเมนูในบุฟเฟ่ต์</span>
                    </div>
                ) : (
                    selectedMenus.map(opt => {
                        const menu = menus.find(m => m.id === opt.menu_id);
                        if (!menu) return null;

                        return (
                            <div key={opt.menu_id}>
                                <div className="pop-menus">
                                    <img
                                        src={menu.image_url
                                            ? `${API_BASE}/uploads/${menu.image_url}`
                                            : `${API_BASE}/uploads/noimage.jpeg`}
                                        alt=""
                                    />
                                    <div className="menus-span">
                                        <span className="menu-name">{menu.name}</span>
                                        {opt.is_buffet_included === 0 && (
                                            <span style={{ color: "#fa0", fontSize: 12 }}>(เมนูสั่งเพิ่ม)</span>
                                        )}
                                    </div>
                                    <div className="add-menu">
                                        <FaMinus
                                            className="minus"
                                            onClick={() =>
                                                setSelectedMenus(selectedMenus.filter(m => m.menu_id !== opt.menu_id))
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="line-pop" />
                            </div>
                        );
                    })
                )}
            </div>

            <div className="line" />

            <div className="menu-con">
                {noMenusAtAll ? (
                    <div className="no-data-message">
                        <span>ไม่มีข้อมูลเมนูในระบบ</span>
                    </div>
                ) : noResults ? (
                    <div className="no-data-message">
                        <span>ไม่พบเมนูที่ค้นหา</span>
                    </div>
                ) : noCategoryResults ? (
                    <div className="no-data-message">
                        <span>ไม่มีเมนูในหมวดนี้</span>
                    </div>
                ) : (
                    menus
                        .filter(menu => !selectedMenus.some(m => m.menu_id === menu.id))
                        .filter(menu =>
                            isSearch
                                ? menu.name.toLowerCase().includes(searchTerm.toLowerCase())
                                : activeCategory === 'All'
                                    ? true
                                    : menu.category_name === activeCategory
                        )
                        .map(menu => (
                            <div key={menu.id}>
                                <div className="pop-menus">
                                    <img
                                        src={menu.image_url
                                            ? `${API_BASE}/uploads/${menu.image_url}`
                                            : `${API_BASE}/uploads/noimage.jpeg`}
                                        alt=""
                                    />
                                    <div className="menus-span">
                                        <span className='menu-name'>{menu.name}</span>
                                    </div>
                                    <div className="add-menu">
                                        <FaPlus
                                            className='plus'
                                            onClick={() => setPendingAddMenuId(menu.id)}
                                        />
                                    </div>
                                </div>
                                <div className="line-pop" />
                            </div>
                        ))
                )}
            </div>

            <ModalWrapper
                isOpen={!!pendingAddMenuId}
                onClose={() => setPendingAddMenuId(null)}
            >
                <div className="popup-confirm">
                    <div
                        className="confirm-left no-select"
                        onClick={() => {
                            addBuffetMenu(pendingAddMenuId, 1); // 1 = รวมในบุฟเฟ่ต์
                            setPendingAddMenuId(null);
                        }}
                    >
                        <span>เพิ่มในบุฟเฟ่ต์</span>
                    </div>
                    <div className="line-between" />
                    <div
                        className="confirm-right no-select"
                        onClick={() => {
                            addBuffetMenu(pendingAddMenuId, 0); // 0 = เมนูสั่งเพิ่ม
                            setPendingAddMenuId(null);
                        }}
                    >
                        <span>สั่งเพิ่มได้</span>
                    </div>
                </div>
            </ModalWrapper>


            <button type="submit" className='btn-el' onClick={onBack}>บันทึก</button>
        </div>
    )
}

export default PopupBuffet