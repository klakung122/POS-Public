import '../../../styles/admin/Setting.css'
import React, { useState } from 'react'
import { FaTrash, FaPen, FaPlus } from 'react-icons/fa';
import AddTable from './AddTable';

function TableSetting() {
    const [isAdding, setIsAdding] = useState(false);

    const handleBack = () => {
        setIsAdding(false);
    };

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>จัดการโต๊ะ</span>
                    <div className="btn-con">
                        <button className='btn-ps' onClick={() => {
                            setIsAdding(true);
                        }}>
                            <FaPlus />เพิ่มพื้นที่ใหม่
                        </button>
                    </div>
                </div>

                <table className="area-table">
                    <thead>
                        <tr>
                            <th>ชื่อพื้นที่</th>
                            <th>จำนวนโต๊ะ</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <button type="button" className='btn-pen'>
                                    <span>โต๊ะ</span>
                                    <FaPen />
                                </button>
                            </td>
                            <td>12</td>
                            <td>
                                <button type="button" className="btn-de">
                                    <FaTrash />
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {isAdding && (
                <div className="popup-overlay">
                    <div className="popup-content">
                        <AddTable onBack={handleBack} />
                    </div>
                </div>
            )}

        </>
    )
}

export default TableSetting