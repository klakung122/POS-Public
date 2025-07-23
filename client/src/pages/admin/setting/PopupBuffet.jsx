const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft, FaPlus, FaMinus } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function PopupBuffet({ onBack }) {
    const [showPopup, setShowPopup] = useState(false);

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                เพิ่มหัวบุฟเฟ่ต์
            </span>
            <form>
                <label>ชื่อหัวบุฟเฟต์</label>
                <input
                    type="text"
                    className="input"
                />

                <label>ราคา</label>
                <input
                    type="number"
                    className="input"
                />

                <label>รายการอาหาร</label>
                <button className='btn-input' type='button' onClick={() => setShowPopup(true)} >เลือกรายการอาหาร</button>

                <button type="submit" className='btn-el'>บันทึก</button>

                <ModalWrapper isOpen={showPopup}>
                    <PopupMenu onBack={() => setShowPopup(false)} />
                </ModalWrapper>
            </form>
        </div>
    )
}

function PopupMenu({ onBack }) {
    const [categories, setCategories] = useState(['All']);
    const [activeCategory, setActiveCategory] = useState('All');
    const [menus, setMenus] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const isSearch = searchTerm.trim() !== '';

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

            <div className="menu-con">
                <div className="no-data-message">
                    <div className="line" />
                    <span>ไม่มีเมนูในบุฟเฟ่ต์</span>
                </div>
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
                    filteredMenus.map(menu => (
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
                                    />
                                </div>
                            </div>
                            <div className="line-pop" />
                        </div>
                    ))
                )}
            </div>

            <button type="submit" className='btn-el' onClick={onBack}>บันทึก</button>
        </div>
    )
}

export default PopupBuffet