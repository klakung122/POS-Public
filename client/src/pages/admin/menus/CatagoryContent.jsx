import React from 'react'
import { FaPlus, FaPen, FaTrash } from 'react-icons/fa'
import { RxDragHandleDots2 } from "react-icons/rx";

function CatagoryContent() {
    return (
        <>
            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>หมวดหมู่</span>
                    <div className="btn-con">
                        <button className='btn-ad'><FaPlus />เพิ่มหมวดหมู่</button>
                        <button className='btn-se'>บันทึก</button>
                    </div>
                </div>

                <div className="title no-select">
                    <span>แตะค้างที่ไอคอน <RxDragHandleDots2 className='i-cat' /> บนกล่องเพื่อสลับตำแหน่ง</span>
                </div>

                <div className="cat-con">
                    <div className="cat">
                        <RxDragHandleDots2 className='i-cat' />
                        <span className='cat-name'>เมนูประจำร้าน</span>
                        <div className="btn-con">
                            <button className='btn-pen'><FaPen /></button>
                            <div className="line-hi"></div>
                            <button className='btn-de'><FaTrash /></button>
                        </div>
                    </div>

                    <div className="cat">
                        <RxDragHandleDots2 className='i-cat' />
                        <span className='cat-name'>เมนูประจำร้าน</span>
                        <div className="btn-con">
                            <button className='btn-pen'><FaPen /></button>
                            <div className="line-hi"></div>
                            <button className='btn-de'><FaTrash /></button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default CatagoryContent