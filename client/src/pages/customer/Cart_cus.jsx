const API_BASE = import.meta.env.VITE_API_BASE;
import '../../styles/customer/Index_cus.css';
import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { IoNewspaper } from "react-icons/io5";
import { FaConciergeBell, FaPlus, FaMinus, FaAngleLeft } from "react-icons/fa";
import { useParams, useNavigate } from 'react-router-dom';

function Cart_cus() {
    const { order_token } = useParams();
    const navigate = useNavigate();
    const [table, setTable] = useState(null);
    const [error, setError] = useState('');

    const handleNavigate = (path) => {
        navigate(path);
    };

    useEffect(() => {
        fetch(`${API_BASE}/api/table-by-token?token=${order_token}`)
            .then(res => {
                if (!res.ok) throw new Error('ไม่พบโต๊ะหรือโต๊ะถูกปิดไปแล้ว');
                return res.json();
            })
            .then(data => setTable(data))
            .catch(err => setError(err.message));
    }, [order_token]);

    return (
        <div>
            {error ? (
                <div className="no-data-message">⛔ {error}</div>
            ) : !table ? (
                <div className='loading-message'>กำลังโหลด...</div>
            ) : (
                <main>
                    <div className="header">
                        <div className="header-ul">
                            <span>
                                <button type="button" onClick={() => handleNavigate(`..`)}><FaAngleLeft /></button>
                                โต๊ะ : {table.table_name}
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
            )
            }
        </div >
    )
}

export default Cart_cus