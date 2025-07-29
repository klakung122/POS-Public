import React, { useEffect, useState } from 'react';
import { FaConciergeBell, FaAngleLeft } from "react-icons/fa";
import { IoNewspaper, IoSearch } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import ModalWrapper from '../../components/ModalWrapper';
import { alertSwal, confirmSwal } from '../../utils/MySwal';
import '../../styles/customer/Index_cus.css';

function Head_cus({
    table,
    searchTerm,
    setSearchTerm,
    order_token,
    label,
    showBack = true,
    showSearch = true,
}) {
    const [popup, setpopup] = useState(false);

    const navigate = useNavigate();

    const handleNavigate = (path) => {
        navigate(path);
    };

    return (
        <div className="header">
            <div className="header-ul">
                <span>
                    {showBack && (
                        <button type="button" onClick={() => handleNavigate('..')}>
                            <FaAngleLeft />
                        </button>
                    )}
                    โต๊ะ : {table.table_name}
                </span>
                <div className="btn-con">
                    <FaConciergeBell className='ul-i' onClick={() => setpopup(true)} />
                    <IoNewspaper className='ul-i' onClick={() => handleNavigate(`/order/${order_token}/history`)} />
                </div>
            </div>
            <span>{label}</span>
            {showSearch && (
                <div className="search">
                    <IoSearch />
                    <input
                        type="text"
                        placeholder="ค้นหา..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            )}

            <ModalWrapper isOpen={popup} onClose={() => setpopup(false)}>
                <div className="popup-confirm">
                    <div
                        className="confirm-left no-select"
                    >
                        <span>เช็คบิล</span>
                    </div>
                    <div className="line-between" />
                    <div
                        className="confirm-right no-select"
                    >
                        <span>เรียกพนักงาน</span>
                    </div>
                </div>
            </ModalWrapper>
        </div>
    )
}

export default Head_cus