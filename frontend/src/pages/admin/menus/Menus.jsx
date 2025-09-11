import '../../../styles/admin/Menus.css';
import React, { useState, useEffect } from 'react';
import Box from '../../../components/box/Box';
import DropdownMenu from '../../../components/dropdown/DropdownMenu';
import AddMenu from './AddMenu';
import ChoiceContent from './ChoiceContent';
import CatagoryContent from './CatagoryContent';
import { FaPlus, FaTable, FaCaretUp, FaCaretDown, FaAngleRight } from "react-icons/fa";
import ModalWrapper from '../../../components/ModalWrapper';
import DragScroll from '../../../components/DragScroll';

function Menus() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return sessionStorage.getItem('menus_activeComponent') || 'menus';
    });

    useEffect(() => {
        sessionStorage.setItem('menus_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <main className='container'>
                <span className='head'>Menus</span>

                <DragScroll className="drag-scroll-parent">

                    <div className='box-row no-select'>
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
                </DragScroll>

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
                        <button className='btn-ps' onClick={handleBackFromAdd}><FaPlus />เพิ่มเมนู</button>
                    </div>
                </div>

                <DropdownMenu refreshKey={refreshKey} onEdit={handleEdit} searchTerm={searchTerm} />
            </div>

            <ModalWrapper isOpen={isAdding} onClose={handleBackFromForm}>
                <AddMenu onBack={handleBackFromForm} editData={editingMenu} />
            </ModalWrapper>
        </>
    )
}

export default Menus