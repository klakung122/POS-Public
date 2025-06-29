import React from 'react'
import { FaAngleLeft } from "react-icons/fa";

function AddCatagory({ onBack }) {
    return (
        <div className='add'>
            <span className='sub-head'><button type="button" onClick={onBack} ><FaAngleLeft /></button>เพิ่มหมวดหมู่</span>
            <form action="">
                <label>ชื่อหมวดหมู่</label>
                <input className='input' type="text" />
                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    )
}

export default AddCatagory