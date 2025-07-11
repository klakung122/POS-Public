import React, { useState, useEffect } from 'react';
import { FaAngleLeft, FaEye } from "react-icons/fa";

function PopupOrder({ order, onClose, onComplete }) {
    if (!order) return null;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="popup-content" onClick={e => e.stopPropagation()}>
                <div className="add">
                    <span className='sub-head'>
                        <button type='button' onClick={onClose}>
                            <FaAngleLeft />
                        </button>
                        {order.order_number}
                    </span>
                    <div className="order-con">
                        <div className="order-detail">
                            <span>โต๊ะ: {order.table_name}</span>
                            <span>เวลา: {new Date(order.created_at).toLocaleTimeString('th-TH')}</span>
                        </div>
                        <table className="order-items-table">
                            <thead>
                                <tr>
                                    <th>รายการ</th>
                                    <th>จำนวน</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items?.map((item, idx) => {
                                    const choicesLabel = item.choices && item.choices.length > 0
                                        ? ' (' + item.choices.map(c => c.label).join(', ') + ')'
                                        : '';
                                    const noteLabel = item.note && item.note.trim() !== ''
                                        ? ` #${item.note}`
                                        : '';
                                    return (
                                        <tr key={idx}>
                                            <td>{item.menu_name}{choicesLabel}{noteLabel}</td>
                                            <td>{item.quantity}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <button type="button" className='btn-el' onClick={() => onComplete(order.id)}>
                            สำเร็จ
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PopupOrder