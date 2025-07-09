const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React from 'react'
import { useNavigate } from 'react-router-dom';
import { IoNewspaper } from "react-icons/io5";
import { FaConciergeBell, FaPlus, FaMinus, FaAngleLeft } from "react-icons/fa";

function Cart_cus() {
    const navigate = useNavigate();

    return (
        <>
            <main>
                <div className="header">
                    <div className="header-ul">
                        <span>
                            <button type="button" onClick={() => navigate(-1)}><FaAngleLeft /></button>
                            โต๊ะ10
                        </span>
                        <div className="btn-con">
                            <FaConciergeBell className='ul-i' />
                            <IoNewspaper className='ul-i' />
                        </div>
                    </div>
                    <span>Food</span>
                </div>
                <div className="menu-con">
                    <span className='sub-head'>
                        Cart
                    </span>
                    <div className="pop-menus">
                        <img
                            src={`${API_BASE}/uploads/noimage.jpeg`}
                            alt=""
                        />
                        <div className="menus-span">
                            <span>Name</span>
                            <span>60 บาท</span>
                        </div>
                        <div className="add-menu">
                            <FaMinus className='minus' />
                            <span>1</span>
                            <FaPlus className='plus' />
                        </div>
                    </div>
                    <div className="line-pop" />
                </div>
            </main>
        </>
    )
}

export default Cart_cus