const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import Tableic from '../../../components/svg/Tableic'
import Keypad from '../../../components/keypad/Keypad';
import Box from '../../../components/box/Box';
import { FaUser, FaRegClock } from "react-icons/fa";
import { CgArrowsExchangeAlt } from "react-icons/cg";

function TablesContent() {
    const [selectedAreaId, setSelectedAreaId] = useState(null);
    const [areas, setAreas] = useState([]);

    useEffect(() => {
        fetch(`${API_BASE}/api/areas`)
            .then(res => res.json())
            .then(data => {
                setAreas(data);
                if (data.length > 0 && !selectedAreaId) {
                    setSelectedAreaId(data[0].id);
                }
            });
    }, []);

    return (
        <>
            <div className='box-con no-select'>
                {areas.map(area => (
                    <Box
                        key={area.id}
                        className='box box-ms'
                        title={area.name}
                        onClick={() => setSelectedAreaId(area.id)}
                        isActive={selectedAreaId === area.id}
                    />
                ))}
            </div>

            {selectedAreaId && <Tables areaId={selectedAreaId} />}
        </>
    )
}

function Tables({ areaId }) {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [pin, setPin] = useState('');

    useEffect(() => {
        if (!areaId) return;

        fetch(`${API_BASE}/api/tables?area_id=${areaId}`)
            .then(res => res.json())
            .then(data => {
                setTables(data);
                setSelectedTable(null);
            });
    }, [areaId]);

    const handleSubmit = (e) => {
        e.preventDefault();
    };

    const handleTableClick = (table) => {
        if (table.status === 0) {
            setSelectedTable(table);
            setPin('');
        } else if (table.status === 1) {
            setSelectedTable(table);
            console.log(`โต๊ะ ${table.table_name} กำลังใช้งาน`);
        }
    };


    return (
        <div className='tablecontent'>
            <div className="con">
                <span className='sub-head'>โต๊ะ</span>
                <div className="table-con no-select">
                    {tables.map((table) => (
                        <div
                            className={`tables ${table.status === 1 ? 'busy' : ''}`}
                            key={table.id}
                            onClick={() => handleTableClick(table)}
                        >
                            <Tableic className='table-i' />
                            <span>{table.table_name}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="con">
                {!selectedTable ? (
                    <div className="table-message">
                        <span>คลิกที่รูปเพื่อเลือกเปิดบิล</span>
                    </div>
                ) : selectedTable.status === 0 ? (
                    <>
                        <span className='sub-head'>โต๊ะ • {selectedTable.table_name}</span>
                        <form onSubmit={handleSubmit}>
                            <span className='count-people'>จำนวนลูกค้า <FaUser /></span>
                            <Keypad value={pin} onChange={setPin} />
                            <input type="hidden" name="pin" value={pin} />
                            <button className='keypad-btn' type="submit">พิมพ์ QR Code</button>
                        </form>
                    </>
                ) : selectedTable.status === 1 ? (
                    <>
                        <span className='sub-head'>โต๊ะ • {selectedTable.table_name}</span>
                        <div className="status-table">
                            <span><FaRegClock />15:43</span>
                            <span><FaUser />3 คน</span>
                        </div>
                        <div className='line' />
                        <div className="btn-con">
                            <button className='btn-move'><CgArrowsExchangeAlt /><span>ย้ายโต๊ะ</span></button>
                            <button className='btn-bill'>พิมพ์ใบแจ้งหนี้</button>
                        </div>
                        <button className='btn-el'>ชำระเงิน</button>

                    </>
                ) : null}
            </div>
        </div>
    );
}

export default TablesContent