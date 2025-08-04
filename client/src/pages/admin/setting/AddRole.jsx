const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft, FaPlus, FaTrash } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function AddRole({ onBack }) {
    return (
        <>
            <div className='add'>
                <span className='sub-head'>
                    <button type="button" onClick={onBack}><FaAngleLeft /></button>
                    เพิ่มตำแหน่ง
                </span>

                <form>
                    <label>ชื่อตำแหน่ง</label>
                    <input
                        type="text"
                        className="input"
                    />
                    <button type="submit" className='btn-el'>บันทึก</button>
                </form>
            </div>
        </>
    )
}

export default AddRole