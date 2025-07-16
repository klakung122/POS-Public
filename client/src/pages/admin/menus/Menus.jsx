import '../../../styles/admin/Menus.css';
import React, { useState, useEffect } from 'react';
import Box from '../../../components/box/Box';
import Sidebar from '../../../components/sidebar/Sidebar';
import DropdownMenu from '../../../components/dropdown/DropdownMenu';
import AddMenu from './AddMenu';
import ChoiceContent from './ChoiceContent';
import CatagoryContent from './CatagoryContent';
import SearchSlide from '../../../components/functionslide/SearchSlide';
import { FaPlus, FaTable, FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";

function Menus() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('menus_activeComponent') || 'menus';
    });

    useEffect(() => {
        localStorage.setItem('menus_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <Sidebar />

            <main className='container'>
                <span className='head'>Menus</span>

                <div className='box-con box-overflow no-select'>
                    <Box
                        className='box-ms'
                        title="เมนูอาหาร"
                        onClick={() => handleBoxClick('menus')}
                        isActive={activeComponent === 'menus'}
                    />
                    <Box
                        className='box-ms'
                        title="ตัวเลือก"
                        onClick={() => handleBoxClick('choice')}
                        isActive={activeComponent === 'choice'}
                    />
                    <Box
                        className='box-ms'
                        title="หมวดหมู่"
                        onClick={() => handleBoxClick('category')}
                        isActive={activeComponent === 'category'}
                    />
                </div>

                {activeComponent === 'menus' && <MainPage />}
                {activeComponent === 'choice' && <ChoiceContent />}
                {activeComponent === 'category' && <CatagoryContent />}
            </main>
        </>
    );
}

function MainPage() {
    const [isAdding, setIsAdding] = useState(false);
    const [editingMenu, setEditingMenu] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');

    const handleBackFromAdd = () => {
        setEditingMenu(null);
        setIsAdding(true);
    };

    const handleEdit = (menu) => {
        setEditingMenu(menu);      // 👈 ส่งเมนูที่จะแก้
        setIsAdding(true);         // 👈 เปิด popup
    };

    const handleBackFromForm = () => {
        setEditingMenu(null);
        setIsAdding(false);
        setRefreshKey(prev => prev + 1); // รีโหลดเมนูใหม่
    };

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>เมนูอาหาร</span>
                    <div className="btn-con">
                        <SearchSlide onSearchChange={(value) => setSearchTerm(value)} />
                        <button className='btn-ps' onClick={handleBackFromAdd}><FaPlus />เพิ่มเมนู</button>
                    </div>
                </div>

                <DropdownMenu refreshKey={refreshKey} onEdit={handleEdit} searchTerm={searchTerm} />
            </div>

            {isAdding && (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <AddMenu onBack={handleBackFromForm} editData={editingMenu} />
                    </div>
                </div>
            )}
        </>
    )
}

export default Menus