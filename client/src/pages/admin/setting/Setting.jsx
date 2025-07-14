import '../../../styles/admin/Setting.css'
import React, { useState, useEffect } from 'react'
import Sidebar from '../../../components/sidebar/Sidebar'
import Box from '../../../components/box/Box'
import TableSetting from './TableSetting'

function Setting() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('setting_activeComponent') || 'tables';
    });

    useEffect(() => {
        localStorage.setItem('setting_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <Sidebar />

            <main className='container'>
                <span className='head'>Setting</span>

                <div className='box-con box-overflow no-select'>
                    <Box
                        className='box box-ms'
                        title="จัดการโต๊ะ"
                        onClick={() => handleBoxClick('tables')}
                        isActive={activeComponent === 'tables'}
                    />
                </div>

                {activeComponent === 'tables' && <TableSetting />}
            </main>
        </>
    )
}

export default Setting