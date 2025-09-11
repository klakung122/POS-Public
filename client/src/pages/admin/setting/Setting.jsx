import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import Box from '../../../components/box/Box';
import TableSetting from './TableSetting';
import Buffet from './Buffet';
import Purchase from './Purchase';
import Info from './Info';
import User from './User';
import Language from './Language';
import DragScroll from '../../../components/DragScroll';

function Setting() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return sessionStorage.getItem('setting_activeComponent') || 'tables';
    });

    useEffect(() => {
        sessionStorage.setItem('setting_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <main className='container'>
                <span className='head'>Setting</span>
                <DragScroll className="drag-scroll-parent">
                    <div className='box-row no-select'>
                        <Box
                            className='box box-ms'
                            title="จัดการโต๊ะ"
                            onClick={() => handleBoxClick('tables')}
                            isActive={activeComponent === 'tables'}
                        />

                        <Box
                            className='box box-ms'
                            title="ภาษา"
                            onClick={() => handleBoxClick('lang')}
                            isActive={activeComponent === 'lang'}
                        />

                        <Box
                            className='box box-ms'
                            title="การชำระเงิน"
                            onClick={() => handleBoxClick('purchase')}
                            isActive={activeComponent === 'purchase'}
                        />

                        <Box
                            className='box box-ms'
                            title="บุฟเฟ่ต์"
                            onClick={() => handleBoxClick('buffet')}
                            isActive={activeComponent === 'buffet'}
                        />

                        <Box
                            className='box box-ms'
                            title="พนักงาน"
                            onClick={() => handleBoxClick('user')}
                            isActive={activeComponent === 'user'}
                        />

                        <Box
                            className='box box-ms'
                            title="ข้อมูลร้าน"
                            onClick={() => handleBoxClick('name')}
                            isActive={activeComponent === 'name'}
                        />
                    </div>
                </DragScroll>

                {activeComponent === 'tables' && <TableSetting />}
                {activeComponent === 'lang' && <Language />}
                {activeComponent === 'purchase' && <Purchase />}
                {activeComponent === 'buffet' && <Buffet />}
                {activeComponent === 'user' && <User />}
                {activeComponent === 'name' && <Info />}
            </main>
        </>
    )
}

export default Setting