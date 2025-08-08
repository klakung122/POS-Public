import React, { useEffect, useState, useRef } from 'react';
import { IoClose } from "react-icons/io5";
import '../../styles/customer/ChoicePopup.css';

function ChoicePopup({ menu, choiceGroups, onClose, onConfirm, apiBase, buffetEnabled, lang }) {
    const popupRef = useRef(null);
    const [scrolledPastHeader, setScrolledPastHeader] = useState(false);
    const [selectedChoices, setSelectedChoices] = useState({});
    const [isVisible, setIsVisible] = useState(true);
    const [note, setNote] = useState('');
    const [error, setError] = useState(null);
    const hidePrice = buffetEnabled && menu.is_buffet_included === 1;

    const isGroupMaxed = (group) => {
        const groupId = group.id.toString();
        if (!group.is_multiple) return false;
        const selected = selectedChoices[groupId] || [];
        return selected.length >= group.max_choices;
    };

    const isAllRequiredChosen = () => {
        for (const group of choiceGroups) {
            if (group.is_required === 1) {
                const val = selectedChoices[group.id.toString()];
                if (group.is_multiple) {
                    if (!val || val.length === 0) return false;
                } else {
                    if (!val) return false;
                }
            }
        }
        return true;
    };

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

    const handleAddToCart = () => {
        if (!isAllRequiredChosen()) {
            setError("กรุณาเลือกตัวเลือกที่จำเป็นให้ครบทุกกลุ่ม");
            return;
        }
        setError(null);
        onConfirm(getSelectedChoiceObjects(), note);
        setIsVisible(false);
    };

    const labelByLang = {
        th: "ราคาเริ่มต้น",
        en: "From",
        ja: "～から",
        zh: "起",
        ko: "부터",
        fr: "Dès",
        de: "Ab",
        ru: "От",
        es: "Desde",
        vi: "Từ",
    };

    const selectOptionLabelByLang = {
        th: `เลือกตัวเลือกสำหรับ`,
        en: `Select options for`,
        ja: `オプション選択：`,
        zh: `选择选项：`,
        ko: `옵션 선택:`,
        fr: `Choisir pour`,
        de: `Option wählen für`,
        ru: `Выбрать опции для`,
        es: `Elegir opciones para`,
        vi: `Chọn tuỳ chọn cho`,
    };

    const requiredLabelByLang = {
        th: "จำเป็นต้องระบุ",
        en: "Required",
        ja: "必須",
        zh: "必填",
        ko: "필수",
        fr: "Obligatoire",
        de: "Erforderlich",
        ru: "Обязательно",
        es: "Obligatorio",
        vi: "Bắt buộc",
    };

    const pleaseSelectRequiredByLang = {
        th: "* กรุณาเลือกตัวเลือกที่จำเป็น",
        en: "* Please select required options",
        ja: "* 必須のオプションを選択してください",
        zh: "* 请选择必填项",
        ko: "* 필수 옵션을 선택해 주세요",
        fr: "* Veuillez sélectionner les options obligatoires",
        de: "* Bitte wählen Sie die erforderlichen Optionen",
        ru: "* Пожалуйста, выберите обязательные опции",
        es: "* Por favor seleccione las opciones obligatorias",
        vi: "* Vui lòng chọn các tuỳ chọn bắt buộc",
    };

    const noteLabelByLang = {
        th: "หมายเหตุถึงร้าน:",
        en: "Note to restaurant:",
        ja: "お店へのメモ：",
        zh: "给餐厅备注：",
        ko: "매장에 전달사항:",
        fr: "Remarque au restaurant :",
        de: "Hinweis an das Restaurant:",
        ru: "Комментарий для ресторана:",
        es: "Nota para el restaurante:",
        vi: "Ghi chú cho nhà hàng:",
    };

    const notePlaceholderByLang = {
        th: "เช่น ไม่เผ็ด, แยกน้ำ, ไม่ใส่ผัก",
        en: "e.g. Not spicy, separate soup, no veggies",
        ja: "例：辛くしない、スープ別、野菜抜き",
        zh: "如：不要辣，分汤，不加蔬菜",
        ko: "예: 맵지 않게, 국물 따로, 채소 빼고",
        fr: "ex: pas épicé, soupe séparée, sans légumes",
        de: "z.B. nicht scharf, Suppe separat, ohne Gemüse",
        ru: "например: не остро, суп отдельно, без овощей",
        es: "ej: sin picante, sopa aparte, sin verduras",
        vi: "VD: không cay, tách nước, không rau",
    };

    const addToCartLabelByLang = {
        th: "เพิ่มไปยังตะกร้า",
        en: "Add to cart",
        ja: "カートに追加",
        zh: "加入购物车",
        ko: "장바구니에 추가",
        fr: "Ajouter au panier",
        de: "In den Warenkorb",
        ru: "Добавить в корзину",
        es: "Agregar al carrito",
        vi: "Thêm vào giỏ hàng",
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
                    <div className="header-info">
                        <span className='sub-head'>{selectOptionLabelByLang[lang]} {menu.name}</span>
                        <span>{menu.description}</span>
                    </div>
                    {!hidePrice && (
                        <div className="price-de">
                            <span>
                                {parseFloat(menu.price) > 0 &&
                                    `${parseFloat(menu.price) % 1 === 0
                                        ? parseInt(menu.price)
                                        : parseFloat(menu.price).toFixed(2)}`
                                }
                            </span>
                            <span>{labelByLang[lang]}</span>
                        </div>
                    )}
                </div>
                {[...choiceGroups]
                    .sort((a, b) => (b.is_required ? 1 : 0) - (a.is_required ? 1 : 0))
                    .map(group => {
                        // คำนวณ requiredError ก่อน return (ตรงนี้คือจุดที่ต้องเพิ่ม!)
                        const requiredError =
                            error && group.is_required === 1 &&
                            (
                                group.is_multiple
                                    ? !(selectedChoices[group.id.toString()] && selectedChoices[group.id.toString()].length > 0)
                                    : !selectedChoices[group.id.toString()]
                            );
                        return (
                            <div key={group.id} className="choice-group">
                                <div className='name-choice'>
                                    <span>{group.name}</span>
                                    <div style={{ display: "flex", gap: 5 }}>
                                        {group.max_choices > 1 && (
                                            <span style={{ fontSize: 12, color: "#999", marginLeft: 4 }}>
                                                (เลือกได้สูงสุด {group.max_choices} ตัวเลือก)
                                            </span>
                                        )}
                                        {group.is_required === 1 && <span className='is-req'>{requiredLabelByLang[lang]}</span>}
                                    </div>
                                </div>
                                <div className="choices-list">
                                    {group.choices.map(choice => {
                                        const groupId = group.id.toString();
                                        const selected = selectedChoices[groupId] || [];
                                        const checked = group.is_multiple ? selected.includes(choice.id.toString()) : selectedChoices[groupId] === choice.id.toString();
                                        // ถ้าเลือกครบ max แล้ว && อันนี้ยังไม่ได้เลือก ให้ disabled
                                        const disabled = group.is_multiple && !checked && isGroupMaxed(group);

                                        return (
                                            <div key={choice.id} className="choice">
                                                <label className='radio-row no-select'>
                                                    <input
                                                        className='radio-input'
                                                        type={group.is_multiple ? 'checkbox' : 'radio'}
                                                        name={`group-${group.id}`}
                                                        value={choice.id}
                                                        checked={checked}
                                                        disabled={disabled}
                                                        onChange={(e) => {
                                                            const { checked, value } = e.target;
                                                            setSelectedChoices((prev) => {
                                                                if (group.is_multiple) {
                                                                    const existing = prev[groupId] || [];
                                                                    let updated;
                                                                    if (checked) {
                                                                        // ถ้าเกิน limit ก็ไม่ให้เพิ่ม
                                                                        if (existing.length >= group.max_choices) return prev;
                                                                        updated = [...existing, value];
                                                                    } else {
                                                                        updated = existing.filter((v) => v !== value);
                                                                    }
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
                                                            {!hidePrice && parseFloat(choice.extra_price) > 0 &&
                                                                `+${parseFloat(choice.extra_price) % 1 === 0
                                                                    ? parseInt(choice.extra_price)
                                                                    : parseFloat(choice.extra_price).toFixed(2)}`
                                                            }
                                                        </span>
                                                    </div>
                                                </label>
                                            </div>
                                        );
                                    })}
                                </div>
                                {requiredError && (
                                    <div style={{ color: "red", fontSize: "14px", margin: "4px 0 0 0" }}>
                                        {pleaseSelectRequiredByLang[lang]}
                                    </div>
                                )}
                                <div className="line-pop" />
                            </div>
                        );
                    })}
                <div className="note-box">
                    <label>{noteLabelByLang[lang]}</label>
                    <textarea
                        placeholder={notePlaceholderByLang[lang]}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </div>
            </div>
            <div className="btnel-con">
                <button
                    className='btn-el'
                    onClick={handleAddToCart}
                >
                    {addToCartLabelByLang[lang]}
                    {!hidePrice &&
                        <> - {totalPrice % 1 === 0 ? parseInt(totalPrice) : totalPrice.toFixed(2)}</>
                    }
                </button>
            </div>
        </div>
    )
}

export default ChoicePopup;