const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft, FaPlus } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function AddUser({ onBack }) {
    const [Popup, setPopup] = useState(false);
    const [PopupRole, setPopupRole] = useState(false);

    return (
        <>
            <div className='add'>
                <span className='sub-head'>
                    <button type="button" onClick={onBack}><FaAngleLeft /></button>
                    เพิ่มพนักงาน
                </span>

                <form>
                    <label>ชื่อพนักงาน</label>
                    <input
                        type="text"
                        className="input"
                    />
                    <label>ชื่อผู้ใช้(สำหรับเข้าสู่ระบบ)</label>
                    <input
                        type="text"
                        className="input"
                    />
                    <label>รหัสผ่าน</label>
                    <input
                        type="text"
                        className="input"
                    />

                    <label>ยืนยันรหัสผ่าน</label>
                    <input
                        type="text"
                        className="input"
                    />

                    <label>ตำแหน่งพนักงาน</label>
                    <button type="button" className='btn-input' onClick={() => { setPopup(true); }}>
                        เลือกตำแหน่งพนักงาน
                    </button>

                    <button type="submit" className='btn-el'>บันทึก</button>
                </form>
            </div>

            <ModalWrapper isOpen={Popup}>
                <div className="add">
                    <span className='sub-head'>
                        เลือกตำแหน่งพนักงาน
                    </span>
                    <label className='radio-row no-select'>
                        <input
                            type="radio"
                            name="category"
                            className='radio-input'
                        />
                        RoleName
                    </label>
                    <button type="submit" className='btn-el' onClick={() => { setPopup(false); }}>ตกลง</button>
                </div>
            </ModalWrapper>
        </>
    )
}

export default AddUser