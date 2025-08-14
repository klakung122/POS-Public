import './Box.css'
import React, { useRef } from 'react'
import { FaMoneyBillTrendUp, FaBell } from "react-icons/fa6";
import { GoAlertFill as AlertIcon } from 'react-icons/go';
import { MdTableBar as TableIcon } from 'react-icons/md';

function Box({ title, icon, isActive, label1, label2, className, classNameIcon, onClick }) {
    const iconMap = {
        money: <FaMoneyBillTrendUp className="icon-box" />,
        alert: <AlertIcon className="icon-box" />,
        table: <TableIcon className="icon-box" />,
        noti: <FaBell className={`icon-box ${classNameIcon || ''}`} />
    };

    const st = useRef({ down: false, x: 0, y: 0, moved: false });
    const TH = 9; // px

    const onPD = (e) => {
        st.current.down = true;
        st.current.x = e.clientX ?? (e.touches?.[0]?.clientX || 0);
        st.current.y = e.clientY ?? (e.touches?.[0]?.clientY || 0);
        st.current.moved = false;
    };

    const onPM = (e) => {
        if (!st.current.down) return;
        const cx = e.clientX ?? (e.touches?.[0]?.clientX || 0);
        const cy = e.clientY ?? (e.touches?.[0]?.clientY || 0);
        const dx = cx - st.current.x;
        const dy = cy - st.current.y;
        if (Math.abs(dx) > TH || Math.abs(dy) > TH) st.current.moved = true;
        // ถ้ากำลังลากอยู่ ปล่อยให้ container เลื่อน (อย่า block อะไร)
    };

    const onPU = (e) => {
        if (!st.current.down) return;
        const moved = st.current.moved;
        st.current.down = false;
        st.current.moved = false;

        if (!moved) {
            // นับเป็น "คลิก" แบบ programmatic -> ชัวร์สุด
            onClick && onClick(e);
        }
    };

    const onKey = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick && onClick(e);
        }
    };

    return (
        <div
            className={`box ${isActive ? 'active-box' : ''} ${className || ''}`}
            onPointerDown={onPD}
            onPointerMove={onPM}
            onPointerUp={onPU}
            onPointerCancel={onPU}
            onKeyDown={onKey}
            tabIndex={0}
            role="button"
            draggable="false"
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