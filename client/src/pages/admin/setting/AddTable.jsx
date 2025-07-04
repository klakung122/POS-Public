import React from 'react'
import { FaAngleLeft } from "react-icons/fa";

function AddTable({ onBack }) {
    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                เพิ่มพื้นที่ใหม่
            </span>
            <form action="">
                <label>ชื่อพื้นที่</label>
                <input type="text" className='input' />

                <label>จำนวนโต๊ะ</label>
                <input type="text" className='input' />

                <label>รหัสโต๊ะ(ถ้ามี)</label>
                <input type="text" className='input' />
                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    )
}

export default AddTable