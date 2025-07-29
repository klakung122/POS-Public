import './Box.css'
import React, { useState } from 'react'
import { FaMoneyBillTrendUp, FaBell } from "react-icons/fa6";
import { GoAlertFill as AlertIcon } from 'react-icons/go';
import { MdTableBar as TableIcon } from 'react-icons/md';

function Box({ title, icon, onClick, isActive, label1, label2, className, classNameIcon }) {
    const iconMap = {
        money: <FaMoneyBillTrendUp className="icon-box" />,
        alert: <AlertIcon className="icon-box" />,
        table: <TableIcon className="icon-box" />,
        noti: <FaBell className={`icon-box ${classNameIcon}`} />
    };

    return (
        <div
            className={`box ${isActive ? 'active-box' : ''} ${className}`}
            onClick={onClick}
        >
            {iconMap[icon]}
            <div className="box-title">
                <span>{title}</span>
                <span>{label1}</span>
                <span>{label2}</span>
            </div>
        </div>
    );
}

export default Box;