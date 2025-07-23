import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { FaTrash, FaPen, FaPlus } from 'react-icons/fa';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import PopupBuffet from './PopupBuffet';

function Buffet() {
    const [isAdding, setIsAdding] = useState(false);

    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>บุฟเฟ่ต์</span>
                    <div className="btn-con">
                        <button className='btn-ps' onClick={() => {
                            setIsAdding(true);
                        }}>
                            <FaPlus />เพิ่มหัวบุฟเฟ่ต์
                        </button>
                    </div>
                </div>
                <table className="area-table">
                    <thead>
                        <tr>
                            <th>ชื่อหัวบุฟเฟต์</th>
                            <th>ราคา</th>
                            <th>จำนวนรายการอาหาร</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                        </tr>
                        <tr>
                            <td>
                                <span>699</span>
                            </td>
                            <td>
                                <span>699</span>
                            </td>
                            <td>1</td>
                            <td className='btn-con'>
                                <button type="button" className='btn-pen'><FaPen /></button>
                                <div className="line-hi"></div>
                                <button type="button" className="btn-de">
                                    <FaTrash />
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <ModalWrapper isOpen={isAdding} onClose={() => { setIsAdding(false); }}>
                <PopupBuffet
                    onBack={() => {
                        setIsAdding(false);
                    }}
                />
            </ModalWrapper>
        </>
    )
}

export default Buffet