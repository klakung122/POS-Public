import React, { useEffect, useState, useRef } from 'react';
import { IoClose } from "react-icons/io5";
import '../../styles/customer/ChoicePopup.css';

function ChoicePopup({ menu, choiceGroups, onClose, onConfirm, apiBase }) {
    const popupRef = useRef(null);
    const [scrolledPastHeader, setScrolledPastHeader] = useState(false);
    const [selectedChoices, setSelectedChoices] = useState({});
    const [isVisible, setIsVisible] = useState(true);
    const [note, setNote] = useState('');

    const basePrice = parseFloat(menu.price) || 0;

    const totalExtraPrice = Object.entries(selectedChoices).reduce((sum, [groupId, val]) => {
        const group = choiceGroups.find(g => g.id.toString() === groupId);
        if (!group) return sum;

        if (group.is_multiple && Array.isArray(val)) {
            return sum + val.reduce((acc, choiceId) => {
                const c = group.choices.find(ch => ch.id.toString() === choiceId);
                return acc + (c ? parseFloat(c.extra_price || 0) : 0);
            }, 0);
        } else {
            const c = group.choices.find(ch => ch.id.toString() === val);
            return sum + (c ? parseFloat(c.extra_price || 0) : 0);
        }
    }, 0);

    const totalPrice = basePrice + totalExtraPrice;

    useEffect(() => {
        const handleScroll = () => {
            if (!popupRef.current) return;
            const popupHeader = popupRef.current.querySelector('.popup-header');
            const scrollTop = popupRef.current.scrollTop;
            const headerTop = popupHeader?.offsetTop || 0;

            setScrolledPastHeader(scrollTop >= headerTop);
        };

        const popup = popupRef.current;
        popup?.addEventListener('scroll', handleScroll);
        return () => popup?.removeEventListener('scroll', handleScroll);
    }, []);

    const getSelectedChoiceObjects = () => {
        const result = [];
        choiceGroups.forEach(group => {
            const groupId = group.id.toString();
            const selected = selectedChoices[groupId];

            if (group.is_multiple && Array.isArray(selected)) {
                selected.forEach(choiceId => {
                    const choice = group.choices.find(c => c.id.toString() === choiceId);
                    if (choice) result.push(choice);
                });
            } else if (!group.is_multiple && selected) {
                const choice = group.choices.find(c => c.id.toString() === selected);
                if (choice) result.push(choice);
            }
        });
        return result;
    };

    return (
        <div
            className={`choice-slideup ${isVisible ? 'slide-up' : 'slide-out'}`}
            onAnimationEnd={() => {
                if (!isVisible) onClose();
            }}
            ref={popupRef}
        >
            <img
                className="menu-image"
                src={menu.image_url
                    ? `${apiBase}/uploads/${menu.image_url}`
                    : `${apiBase}/uploads/noimage.jpeg`}
                alt={menu.name}
            />
            <div className={`header-close ${scrolledPastHeader ? 'show-bg' : ''}`}>
                <span className='header-name'>{menu.name}</span>
                <IoClose className="close-btn" onClick={() => setIsVisible(false)} />
            </div>
            <div className="popup-con">
                <div className="popup-header">
                    <span className='sub-head'>เลือกตัวเลือกสำหรับ {menu.name}</span>
                    <div className="price-de">
                        <span>
                            {parseFloat(menu.price) > 0 &&
                                `${parseFloat(menu.price) % 1 === 0
                                    ? parseInt(menu.price)
                                    : parseFloat(menu.price).toFixed(2)}`
                            }
                        </span>
                        <span>ราคาเริ่มต้น</span>
                    </div>
                </div>
                {[...choiceGroups]
                    .sort((a, b) => (b.is_required ? 1 : 0) - (a.is_required ? 1 : 0))
                    .map(group => (
                        <div key={group.id} className="choice-group">
                            <div className='name-choice'>
                                <span>{group.name}</span>
                                {group.is_required === 1 && <span className='is-req'>จำเป็นต้องระบุ</span>}
                            </div>
                            <div className="choices-list">
                                {group.choices.map(choice => (
                                    <div key={choice.id} className="choice">
                                        <label className='radio-row no-select'>
                                            <input
                                                className='radio-input'
                                                type={group.is_multiple ? 'checkbox' : 'radio'}
                                                name={`group-${group.id}`}
                                                value={choice.id}
                                                onChange={(e) => {
                                                    const { checked, value } = e.target;
                                                    setSelectedChoices((prev) => {
                                                        const groupId = group.id.toString();
                                                        if (group.is_multiple) {
                                                            const existing = prev[groupId] || [];
                                                            const updated = checked
                                                                ? [...existing, value]
                                                                : existing.filter((v) => v !== value);
                                                            return { ...prev, [groupId]: updated };
                                                        } else {
                                                            return { ...prev, [groupId]: value };
                                                        }
                                                    });
                                                }}
                                            />
                                            <div className="extra-price">
                                                <span>{choice.label}</span>
                                                <span>
                                                    {parseFloat(choice.extra_price) > 0 &&
                                                        `+${parseFloat(choice.extra_price) % 1 === 0
                                                            ? parseInt(choice.extra_price)
                                                            : parseFloat(choice.extra_price).toFixed(2)}`
                                                    }
                                                </span>
                                            </div>
                                        </label>
                                    </div>
                                ))}
                            </div>
                            <div className="line-pop" />
                        </div>
                    ))}
                <div className="note-box">
                    <label>หมายเหตุถึงร้าน:</label>
                    <textarea
                        placeholder="เช่น ไม่เผ็ด, แยกน้ำ, ไม่ใส่ผัก"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </div>

            </div>
            <div className="btnel-con">
                <button
                    className='btn-el'
                    onClick={() => {
                        onConfirm(getSelectedChoiceObjects(), note);
                        setIsVisible(false);
                    }}
                >เพิ่มไปยังตะกร้า - {totalPrice}</button>
            </div>
        </div>
    )
}

export default ChoicePopup;