import React from 'react'

function AddCatagory() {
    return (
        <div className='add'>
            <span className='sub-head'>เพิ่มหมวดหมู่</span>
            <form action="">
                <label htmlFor="">ชื่อหมวดหมู่</label>
                <input type="text" />
                <button type="submit">บันทึก</button>
            </form>
        </div>
    )
}

export default AddCatagory