import '../../../styles/admin/Menus.css';
import React, { useState, useEffect } from 'react';
import Box from '../../../components/box/Box';
import Sidebar from '../../../components/sidebar/Sidebar';
import ChoiceContent from './ChoiceContent';
import CatagoryContent from './CatagoryContent';
import DropdownMenu from '../../../components/dropdown/DropdownMenu';
import { FaSearch, FaPlus, FaTable } from "react-icons/fa";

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

                <div className='box-con no-select'>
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
    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>เมนูอาหาร</span>
                    <div className="btn-con">
                        <button className='btn-sh'><FaSearch /></button>
                        <button className='btn-te'><FaTable />แก้ไขตารางเมนู</button>
                        <button className='btn-ps'><FaPlus />เพิ่มเมนู</button>
                    </div>
                </div>

                <DropdownMenu />
            </div>
        </>
    )
}

export default Menus