import React, { useState, useEffect } from 'react'
import Tableic from '../../../components/svg/Tableic'
import Keypad from '../../../components/keypad/Keypad';
import Box from '../../../components/box/Box';
import { FaUser } from "react-icons/fa";

function TablesContent() {
    const [activeComponent, setActiveComponent] = useState(() => {
        return localStorage.getItem('tables_activeComponent') || 'table';
    });

    useEffect(() => {
        localStorage.setItem('tables_activeComponent', activeComponent || '');
    }, [activeComponent]);

    const handleBoxClick = (component) => {
        setActiveComponent(component);
    };

    return (
        <>
            <Box
                className='box box-ms'
                title="โต๊ะ"
                onClick={() => handleBoxClick('table')}
                isActive={activeComponent === 'table'}
            />

            {activeComponent === 'table' && <Tables />}
        </>
    )
}

function Tables() {
    const [tableCount, setTableCount] = useState(20);

    const [pin, setPin] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
    };

    return (
        <>
            <div className='tablecontent'>
                <div className="con">
                    <span className='sub-head'>โต๊ะ</span>
                    <div className="table-con no-select">
                        {[...Array(tableCount)].map((_, index) => (
                            <div className="tables" key={index}>
                                <Tableic className='table-i' />
                                <span>{index + 1}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="con">
                    <span className='sub-head'>โต๊ะ • 1</span>
                    <form onSubmit={handleSubmit}>
                        <span className='count-people'>จำนวนลูกค้า <FaUser /></span>

                        <Keypad value={pin} onChange={setPin} />

                        <input type="hidden" name="pin" value={pin} />

                        <button className='keypad-btn' type="submit">พิมพ์ QR Code</button>
                    </form>
                </div>
            </div>
        </>
    )
}

export default TablesContent