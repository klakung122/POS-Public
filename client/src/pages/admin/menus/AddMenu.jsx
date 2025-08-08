const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaAngleLeft, FaAngleRight, FaTrash } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';

function AddMenu({ onBack, editData, defaultTranslations = {} }) {
    const [showPopupCatagory, setShowPopupCatagory] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [showPopupChoice, setShowPopupChoice] = useState(false);
    const [showPopupBuffet, setShowPopupBuffet] = useState(false);
    const [selectedChoiceGroups, setSelectedChoiceGroups] = useState([]);
    const [choiceGroups, setChoiceGroups] = useState([]);
    const [menuName, setMenuName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [errors, setErrors] = useState({});
    const [errorFields, setErrorFields] = useState([]);
    const isEditing = !!editData;
    const [existingImage, setExistingImage] = useState(null);
    const [enabled, setEnabled] = useState(false);
    const [buffetOptions, setBuffetOptions] = useState([]);
    const [buffetList, setBuffetList] = useState([]);
    const [buffetToDelete, setBuffetToDelete] = useState([]);
    const [buffetOriginal, setBuffetOriginal] = useState([]);
    const [langs, setLangs] = useState([]);
    const [translations, setTranslations] = useState(defaultTranslations);
    const [multiLangMode, setMultiLangMode] = useState(false);
    const [isNameDirty, setIsNameDirty] = useState(false);
    const [descTranslations, setDescTranslations] = useState({});
    const [isDescDirty, setIsDescDirty] = useState(false);


    const debounceTimer = useRef();
    const debounceDescTimer = useRef();

    useEffect(() => {
        axios.get(`${API_BASE}/api/languages`)
            .then(res => {
                const activeLangs = res.data.filter(lang => lang.code !== 'th');
                setLangs(activeLangs);
            })
            .catch(err => console.error('โหลดภาษาไม่สำเร็จ:', err));
    }, []);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/multilang_mode`)
            .then(res => setMultiLangMode(!!Number(res.data.status))); // <<== เปลี่ยน value เป็น status
    }, []);

    useEffect(() => {
        if (!multiLangMode) return;
        if (!isNameDirty) return; // <== สำคัญ!
        if (debounceTimer.current) clearTimeout(debounceTimer.current);

        if (menuName.trim()) {
            debounceTimer.current = setTimeout(async () => {
                const results = await Promise.all(
                    langs.map(async lang => {
                        const { code } = lang;
                        if (translations[code]) return { code, text: translations[code] };
                        try {
                            const res = await axios.post(`${API_BASE}/api/languages/translate`, { text: menuName, target: code });
                            return { code, text: res.data.translation };
                        } catch {
                            return { code, text: '' };
                        }
                    })
                );
                setTranslations(results.reduce((obj, item) => ({ ...obj, [item.code]: item.text }), {}));
            }, 700);
        }
        // eslint-disable-next-line
    }, [menuName, langs, multiLangMode, isNameDirty]);

    useEffect(() => {
        if (!multiLangMode) return;
        if (!isDescDirty) return;
        if (debounceDescTimer.current) clearTimeout(debounceDescTimer.current);

        if (description.trim()) {
            debounceDescTimer.current = setTimeout(async () => {
                const results = await Promise.all(
                    langs.map(async lang => {
                        const { code } = lang;
                        if (descTranslations[code]) return { code, text: descTranslations[code] };
                        try {
                            const res = await axios.post(`${API_BASE}/api/languages/translate`, { text: description, target: code });
                            return { code, text: res.data.translation };
                        } catch {
                            return { code, text: '' };
                        }
                    })
                );
                setDescTranslations(results.reduce((obj, item) => ({ ...obj, [item.code]: item.text }), {}));
            }, 700);
        }
        // eslint-disable-next-line
    }, [description, langs, multiLangMode, isDescDirty]);

    const handleTranslationChange = (langCode, value) => {
        setTranslations(prev => ({
            ...prev,
            [langCode]: value,
        }));
    };

    const handleDescTranslationChange = (langCode, value) => {
        setDescTranslations(prev => ({
            ...prev,
            [langCode]: value,
        }));
    };

    const handleBuffetToggle = (buffetId) => {
        setBuffetOptions(prev => {
            const idx = prev.findIndex(b => b.buffet_id === buffetId);
            if (idx > -1) {
                // ติ๊กออก: เก็บไว้ลบทีหลัง
                setBuffetToDelete(toDel => [...new Set([...toDel, buffetId])]);
                return prev.filter(b => b.buffet_id !== buffetId);
            } else {
                // ติ๊กเข้า: เอาออกจาก toDelete (ถ้ามี)
                setBuffetToDelete(toDel => toDel.filter(id => id !== buffetId));
                return [...prev, { buffet_id: buffetId, is_included: 1 }];
            }
        });
    };

    // สลับ is_included (ถ้าอยากให้ user เลือก "ไม่รวม" ได้ด้วย)
    const handleBuffetIncludeChange = (buffetId, value) => {
        setBuffetOptions(prev =>
            prev.map(b =>
                b.buffet_id === buffetId ? { ...b, is_included: value } : b
            )
        );
    };

    useEffect(() => {
        axios.get(`${API_BASE}/api/buffets`)
            .then(res => setBuffetList(res.data))
            .catch(() => setBuffetList([]));
    }, []);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/buffet`)
            .then(res => setEnabled(res.data.status === 1));
    }, []);

    useEffect(() => {
        if (!editData) {
            setBuffetOptions([]);
            setMenuName('');
            setDescription('');
            setPrice('');
            setSelectedCategory('');
            setSelectedChoiceGroups([]);
            setTranslations({});
            setDescTranslations({});
            return;
        }

        // ดึงข้อมูลหลัก + translations
        axios.get(`${API_BASE}/api/menus/${editData.id}`)
            .then(res => {
                setMenuName(res.data.name || '');
                setDescription(res.data.description || '');
                setPrice(res.data.price || '');
                setSelectedCategory(res.data.category_id || '');
                setTranslations(
                    Object.fromEntries(langs.map(lang =>
                        [lang.code, res.data.translations?.[lang.code]?.name || '']
                    ))
                );
                setDescTranslations(
                    Object.fromEntries(langs.map(lang =>
                        [lang.code, res.data.translations?.[lang.code]?.description || '']
                    ))
                );
            });

        setSelectedFile(null);

        // ดึง choice groups ที่ผูกไว้
        const fetchLinkedChoices = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/menus/${editData.id}/choices`);
                const linked = res.data;
                const formatted = linked.map(group => ({
                    id: group.id,
                    label: group.label,
                    items: group.choices.map(choice => choice.label)
                }));
                setSelectedChoiceGroups(formatted);
            } catch (err) {
                console.error("❌ โหลด choice groups ที่ผูกไว้ล้มเหลว:", err);
            }
        };
        fetchLinkedChoices();

        // ดึง buffet
        const fetchLinkedBuffets = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/menus/${editData.id}/buffets`);
                const mapped = (res.data || []).map(b => ({
                    buffet_id: b.buffet_id,
                    is_included: b.is_buffet_included
                }));
                setBuffetOptions(mapped);
                setBuffetOriginal(mapped);
            } catch (err) {
                setBuffetOptions([]);
                setBuffetOriginal([]);
                console.error("❌ โหลด buffet ที่ผูกไว้ล้มเหลว:", err);
            }
        };
        fetchLinkedBuffets();

    }, [editData, langs]);

    useEffect(() => {
        axios.get(`${API_BASE}/api/categories`)
            .then(res => setCategories(res.data))
            .catch(err => console.error('❌ โหลดหมวดหมู่ล้มเหลว:', err));

        axios.get(`${API_BASE}/api/choices`)
            .then(res => {
                const mapped = res.data.map(group => ({
                    id: group.id,
                    label: group.name,
                    items: group.choices.map(choice => choice.label)
                }));
                setChoiceGroups(mapped);
            })
            .catch(err => console.error('❌ โหลดกลุ่มตัวเลือกล้มเหลว:', err));
    }, []);

    const handleChoiceGroupChange = useCallback((selected) => {
        // เติม label จาก choiceGroups
        const mapped = selected.map(sel => {
            const found = choiceGroups.find(c => c.id === sel.id);
            return {
                ...sel,
                label: sel.label || found?.label || found?.name || '',
                items: found?.items || []
            };
        });

        setSelectedChoiceGroups(mapped);
    }, [choiceGroups]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const errors = [];
        if (!menuName.trim()) errors.push('menuName');
        if (!price || isNaN(price)) errors.push('price');
        if (!selectedCategory) errors.push('category');

        if (errors.length > 0) {
            setErrorFields(errors);
            await alertSwal('กรุณากรอกข้อมูลให้ครบถ้วน', '', 'warning');
            return;
        }

        const menuTranslations = langs.reduce((obj, lang) => {
            obj[lang.code] = {
                name: translations[lang.code] || '',
                description: descTranslations[lang.code] || ''
            };
            return obj;
        }, {});

        const formData = new FormData();
        formData.append('name', menuName);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category_id', selectedCategory);
        formData.append('choice_groups', JSON.stringify(selectedChoiceGroups));

        if (multiLangMode) {
            const menuTranslations = langs.reduce((obj, lang) => {
                obj[lang.code] = {
                    name: translations[lang.code] || '',
                    description: descTranslations[lang.code] || ''
                };
                return obj;
            }, {});
            formData.append('translations', JSON.stringify(menuTranslations));
        }

        if (selectedFile) {
            if (!selectedFile.type.startsWith('image/')) {
                await alertSwal('กรุณาเลือกเฉพาะไฟล์รูปภาพเท่านั้น', '', 'warning');
                return;
            }
            formData.append('image', selectedFile);
        } else if (existingImage) {
            formData.append('existing_image', existingImage);
        }

        try {
            let res, menuId;
            if (isEditing) {
                res = await axios.put(`${API_BASE}/api/menus/${editData.id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                menuId = editData.id;
            } else {
                res = await axios.post(`${API_BASE}/api/menus`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                menuId = res.data.id;
            }

            if (!menuId) throw new Error('ไม่พบรหัสเมนู');

            // 1. เช็ค diff
            // 1.1 ลบ: buffet_id ที่มีใน buffetOriginal แต่ไม่มีใน buffetOptions
            const deleted = buffetOriginal.filter(
                o => !buffetOptions.some(b => b.buffet_id === o.buffet_id)
            );
            for (let buffet of deleted) {
                await axios.delete(`${API_BASE}/api/buffet-menu-items`, {
                    params: { buffet_id: buffet.buffet_id, menu_id: menuId }
                });
            }

            // 1.2 insert: อันที่มีใน options แต่ไม่มีใน original
            const inserted = buffetOptions.filter(
                b => !buffetOriginal.some(o => o.buffet_id === b.buffet_id)
            );
            for (let buffet of buffetOptions) {
                await axios.post(`${API_BASE}/api/buffet-menu-items/single`, {
                    buffet_id: buffet.buffet_id,
                    menu_id: menuId,
                    is_buffet_included: buffet.is_included
                });
            }

            // 1.3 update: อันที่มีอยู่แล้วแต่ is_included เปลี่ยน
            const updated = buffetOptions.filter(b => {
                const found = buffetOriginal.find(o => o.buffet_id === b.buffet_id);
                return found && found.is_included !== b.is_included;
            });
            for (let buffet of updated) {
                await axios.put(`${API_BASE}/api/buffet-menu-items`, {
                    buffet_id: buffet.buffet_id,
                    menu_id: menuId,
                    is_buffet_included: buffet.is_included
                });
            }

            setBuffetToDelete([]);
            setBuffetOriginal(buffetOptions);

            await alertSwal(isEditing ? 'แก้ไขเมนูสำเร็จ!' : 'เพิ่มเมนูสำเร็จ!', '', 'success');
            onBack();
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.message || 'เกิดข้อผิดพลาด';
            await alertSwal('เกิดข้อผิดพลาด', errorMsg, 'error');
            console.error('❌ Server error:', err);
        }
    };

    const handleDelete = async () => {
        const result = await confirmSwal({
            title: 'ลบเมนู?',
            text: 'คุณแน่ใจหรือไม่ว่าต้องการลบเมนูนี้?',
            icon: 'warning',
            confirmText: 'ลบเลย',
            cancelText: 'ยกเลิก',
        });

        if (!result.isConfirmed) return;

        try {
            await axios.delete(`${API_BASE}/api/menus/${editData.id}`);

            await alertSwal('สำเร็จ!', 'ลบเมนูเรียบร้อยแล้ว', 'success');
            onBack();
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.message || 'เกิดข้อผิดพลาด';
            await alertSwal('ผิดพลาด!', errorMsg, 'error');
            console.error('❌ ลบเมนูล้มเหลว:', err);
        }
    };

    return (
        <div className='add'>
            <div className="head-con">
                <span className='sub-head'>
                    <button type="button" onClick={onBack} >
                        <FaAngleLeft />
                    </button>{editData?.id ? 'แก้ไขเมนูอาหาร' : 'เพิ่มเมนูอาหาร'}
                </span>

                {editData?.id && (
                    <button
                        type="button"
                        className="btn-de"
                        onClick={handleDelete}
                    >
                        <FaTrash />
                    </button>
                )}
            </div>


            <form onSubmit={handleSubmit}>
                <label>ชื่อเมนู</label>
                <input
                    className={`input ${errorFields.includes('menuName') ? 'input-error' : ''}`}
                    type="text"
                    value={menuName}
                    onChange={e => {
                        setMenuName(e.target.value);
                        setIsNameDirty(true);
                        setTranslations(prev => {
                            const newObj = {};
                            langs.forEach(l => { newObj[l.code] = ''; });
                            return newObj;
                        });
                    }}
                />

                {multiLangMode && (
                    <>
                        {langs.map(lang => (
                            <div className='form-input' key={lang.code}>
                                <label>ชื่อหมวดหมู่ {lang.name}</label>
                                <input
                                    className='input'
                                    type="text"
                                    value={translations[lang.code] || ''}
                                    onChange={e => handleTranslationChange(lang.code, e.target.value)}
                                />
                            </div>
                        ))}
                    </>
                )}

                <label>หมวดหมู่ที่เลือก: <strong className={`selected ${errorFields.includes('category') ? 'selected-error' : ''}`}>
                    {
                        categories.find(c => c.id === selectedCategory)?.name || 'ยังไม่ได้เลือก'
                    }
                </strong></label>
                <button className='btn-input' type='button' onClick={() => setShowPopupCatagory(true)}>
                    <span>เลือกหมวดหมู่</span>
                    <FaAngleRight />
                </button>

                <ModalWrapper isOpen={showPopupCatagory}>
                    <div className="popup-catagory">
                        <span className='sub-head'>เลือกหมวดหมู่</span>
                        {categories.map((cat) => (
                            <label key={cat.id} className='radio-row no-select'>
                                <input
                                    type="radio"
                                    name="category"
                                    className='radio-input'
                                    value={cat.id}
                                    checked={selectedCategory === cat.id}
                                    onChange={() => setSelectedCategory(cat.id)}
                                />
                                {cat.name}
                            </label>
                        ))}
                        <button className='btn-el' onClick={() => setShowPopupCatagory(false)}>ตกลง</button>
                    </div>
                </ModalWrapper>

                <label>ราคา</label>
                <input
                    className={`input ${errorFields.includes('price') ? 'input-error' : ''}`}
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                />
                <label>ตัวเลือก</label>
                <button className='btn-input' type='button' onClick={() => setShowPopupChoice(true)} >เพิ่มตัวเลือก</button>
                <label>กลุ่มตัวเลือกที่เลือก:</label>
                <ul className='choice-con'>
                    {selectedChoiceGroups.map((group, i) => (
                        <li key={i}>
                            <strong>{group.label}</strong>
                            <ul>
                                {Array.isArray(group.items) &&
                                    group.items.map((item, j) => (
                                        <li key={j}>• {item}</li>
                                    ))}
                            </ul>
                        </li>
                    ))}
                </ul>

                <ModalWrapper isOpen={showPopupChoice}>
                    <div className="popup-catagory">
                        <span className='sub-head'>เลือกตัวเลือก</span>
                        <OptionGroup
                            groups={choiceGroups}
                            value={selectedChoiceGroups}  // ส่งค่าเดิม
                            onChange={groups => setSelectedChoiceGroups(groups)}  // setState ปกติ
                        />
                        <button className='btn-el' onClick={() => setShowPopupChoice(false)}>ตกลง</button>
                    </div>
                </ModalWrapper>

                <label>รูปเมนูอาหาร</label>
                <input type="file" className='btn-input' accept="image/*" onChange={(e) => setSelectedFile(e.target.files[0])} />

                {enabled && (
                    <>
                        <label>หัวบุฟเฟ่ต์</label>
                        <button className='btn-input' type='button' onClick={() => setShowPopupBuffet(true)} >เลือกหัวบุฟเฟ่ต์</button>
                        <label>หัวบุฟเฟ่ต์ที่เลือก:</label>
                        <ul className='choice-con'>
                            {buffetOptions.map(opt => {
                                const bf = buffetList.find(b => b.id === opt.buffet_id);
                                return (
                                    <li key={opt.buffet_id}>
                                        <strong>{bf?.name || `หัวบุฟเฟ่ต์ #${opt.buffet_id}`}</strong>
                                        {opt.is_included === 0 && (
                                            <span style={{ color: "#fa0", marginLeft: 8 }}>(เป็นเมนูสั่งเพิ่ม)</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>

                        <ModalWrapper isOpen={showPopupBuffet} onClose={() => setShowPopupBuffet(false)}>
                            <div className="popup-catagory">
                                <span className='sub-head'>เลือกหัวบุฟเฟ่ต์</span>
                                {buffetList.length === 0 ? (
                                    <div style={{ color: "#aaa", padding: 16 }}>ไม่มีหัวบุฟเฟ่ต์ในระบบ</div>
                                ) : (
                                    buffetList.map(bf => {
                                        const checked = buffetOptions.some(b => b.buffet_id === bf.id);
                                        const thisOption = buffetOptions.find(b => b.buffet_id === bf.id) || {};
                                        return (
                                            <div key={bf.id} className="buffet-row no-select">
                                                <label>
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => handleBuffetToggle(bf.id)}
                                                    />
                                                    {bf.name} <span style={{ color: "#888" }}>({parseFloat(bf.price).toLocaleString()} บาท)</span>
                                                </label>
                                                {checked && (
                                                    <label style={{ marginLeft: 12, fontWeight: 400 }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={thisOption.is_included === 1}
                                                            onChange={() =>
                                                                handleBuffetIncludeChange(
                                                                    bf.id,
                                                                    thisOption.is_included === 1 ? 0 : 1
                                                                )
                                                            }
                                                        />
                                                        รวมในบุฟเฟ่ต์ (ถ้าไม่ติ๊ก = เมนูนี้เป็นสั่งเพิ่ม)
                                                    </label>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                                <button className='btn-el' onClick={() => setShowPopupBuffet(false)}>ตกลง</button>
                            </div>
                        </ModalWrapper>
                    </>
                )}

                <label>คำอธิบาย(ถ้ามี)</label>
                <input
                    type="text"
                    className="input"
                    value={description}
                    onChange={e => {
                        setDescription(e.target.value);
                        setIsDescDirty(true);
                        setDescTranslations(prev => {
                            const obj = {};
                            langs.forEach(l => { obj[l.code] = ''; });
                            return obj;
                        });
                    }}
                />

                {multiLangMode && langs.map(lang => (
                    <div className="form-input" key={lang.code}>
                        <label>คำอธิบาย {lang.name}</label>
                        <input
                            className="input"
                            type="text"
                            value={descTranslations[lang.code] || ''}
                            onChange={e => handleDescTranslationChange(lang.code, e.target.value)}
                        />
                    </div>
                ))}
                <button className='btn-el' type="submit">บันทึก</button>
            </form >
        </div >
    )
}

function OptionGroup({ groups, value = [], onChange }) {
    const [selectedGroups, setSelectedGroups] = useState({});

    // เพื่อป้องกัน loop ให้ sync เฉพาะ mount หรือ value เปลี่ยนจริงๆ เท่านั้น
    const firstUpdate = useRef(true);
    useEffect(() => {
        // sync เฉพาะตอนแรก หรือ value เปลี่ยนขนานใหญ่
        if (firstUpdate.current) {
            const initial = {};
            value.forEach(g => { initial[g.label] = true; });
            setSelectedGroups(initial);
            firstUpdate.current = false;
        }
        // ไม่ใส่ selectedGroups ใน dependency array
        // eslint-disable-next-line
    }, [value]);

    const toggleGroup = (label) => {
        setSelectedGroups(prev => ({
            ...prev,
            [label]: !prev[label]
        }));
    };

    // ส่ง selected ออก
    useEffect(() => {
        const selected = groups
            .filter(g => selectedGroups[g.label])
            .map(g => ({
                id: g.id,
                label: g.label,
                items: g.items
            }));
        onChange(selected);
        // eslint-disable-next-line
    }, [JSON.stringify(selectedGroups), JSON.stringify(groups)]);

    return (
        <>
            {groups.map((group, index) => (
                <div key={index}>
                    <label className="radio-row no-select">
                        <input
                            type="checkbox"
                            checked={!!selectedGroups[group.label]}
                            onChange={() => toggleGroup(group.label)}
                        />
                        {group.label}
                    </label>
                    {selectedGroups[group.label] && (
                        <ul className="choice-ul">
                            {group.items.map((item, i) => (
                                <li key={i}>• {item}</li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </>
    );
}

export default AddMenu