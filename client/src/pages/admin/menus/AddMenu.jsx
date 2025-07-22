const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { FaAngleLeft, FaAngleRight, FaTrash } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';

function AddMenu({ onBack, editData }) {
    const [showPopupCatagory, setShowPopupCatagory] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [showPopupChoice, setShowPopupChoice] = useState(false);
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

    useEffect(() => {
        if (editData) {
            setMenuName(editData.name);
            setDescription(editData.description);
            setPrice(editData.price);
            setSelectedCategory(editData.category_id);
            setSelectedFile(null); // กรณียังไม่อัปโหลดใหม่

            // โหลด choice group ที่เคยเลือกไว้
            const fetchLinkedChoices = async () => {
                try {
                    const res = await fetch(`${API_BASE}/api/menus/${editData.id}/choices`);
                    const linked = await res.json();

                    // ต้องให้กลุ่มที่ผูกไว้มีโครงสร้างเหมือนที่ <CreatableSelect> ใช้
                    // เช่น [{ id: 2, label: "ความเผ็ด", items: ["น้อย", "กลาง"] }]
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
        }
    }, [editData]);

    useEffect(() => {
        fetch(`${API_BASE}/api/categories`)
            .then(res => res.json())
            .then(data => setCategories(data));

        fetch(`${API_BASE}/api/choices`)
            .then(res => res.json())
            .then(data => {
                const mapped = data.map(group => ({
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

        const formData = new FormData();
        formData.append('name', menuName);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category_id', selectedCategory);
        formData.append('choice_groups', JSON.stringify(selectedChoiceGroups));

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
            let res;
            if (isEditing) {
                res = await fetch(`${API_BASE}/api/menus/${editData.id}`, {
                    method: 'PUT',
                    body: formData,
                });
            } else {
                res = await fetch(`${API_BASE}/api/menus`, {
                    method: 'POST',
                    body: formData,
                });
            }

            const result = await res.json();
            if (res.ok) {
                await alertSwal(isEditing ? 'แก้ไขเมนูสำเร็จ!' : 'เพิ่มเมนูสำเร็จ!', '', 'success');
                onBack(); // ปิด popup
            } else {
                await alertSwal('เกิดข้อผิดพลาด', result.error || '', 'error');
            }
        } catch (err) {
            console.error('❌ Server error:', err);
            await alertSwal('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้', '', 'error');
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
            const res = await fetch(`${API_BASE}/api/menus/${editData.id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await alertSwal('สำเร็จ!', 'ลบเมนูเรียบร้อยแล้ว', 'success');
                onBack(); // กลับหน้าหลัก
            } else {
                const data = await res.json();
                await alertSwal('ผิดพลาด!', data.error || 'เกิดข้อผิดพลาด', 'error');
            }
        } catch (err) {
            console.error('❌ ลบเมนูล้มเหลว:', err);
            await alertSwal('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์', '', 'error');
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
                    onChange={(e) => setMenuName(e.target.value)}
                />

                <label>หมวดหมู่ที่เลือก: <strong className={`selected ${errorFields.includes('category') ? 'selected-error' : ''}`}>
                    {
                        categories.find(c => c.id === selectedCategory)?.name || 'ยังไม่ได้เลือก'
                    }
                </strong></label>
                <button className='btn-input' type='button' onClick={() => setShowPopupCatagory(true)}>
                    <span>เลือกหมวดหมู่</span>
                    <FaAngleRight />
                </button>

                {showPopupCatagory && (
                    <div className="popup-overlay">
                        <div className="popup-content">
                            <div className="popup-catagory">
                                <span className='sub-head'>เลือกหมวดหมู่</span>
                                {categories.map((cat) => (
                                    <label key={cat.id}>
                                        <input
                                            type="radio"
                                            name="category"
                                            value={cat.id}
                                            checked={selectedCategory === cat.id}
                                            onChange={() => setSelectedCategory(cat.id)}
                                        />
                                        {cat.name}
                                    </label>
                                ))}
                                <button className='btn-el' onClick={() => setShowPopupCatagory(false)}>ตกลง</button>
                            </div>
                        </div>
                    </div>
                )
                }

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
                {showPopupChoice && (
                    <div className="popup-overlay">
                        <div className="popup-content">
                            <div className="popup-catagory">
                                <span className='sub-head'>เลือกตัวเลือก</span>
                                <OptionGroup
                                    groups={choiceGroups}
                                    onChange={handleChoiceGroupChange}
                                />
                                <button className='btn-el' onClick={() => setShowPopupChoice(false)}>ตกลง</button>
                            </div>
                        </div>
                    </div>
                )
                }

                <label>รูปเมนูอาหาร</label>
                <input type="file" className='btn-input' accept="image/*" onChange={(e) => setSelectedFile(e.target.files[0])} />

                <label>คำอธิบาย(ถ้ามี)</label>
                <input
                    type="text"
                    className='input'
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <button className='btn-el' type="submit">บันทึก</button>
            </form >
        </div >
    )
}

function OptionGroup({ groups, onChange }) {
    const [selectedGroups, setSelectedGroups] = useState({});

    const toggleGroup = (label) => {
        setSelectedGroups(prev => ({
            ...prev,
            [label]: !prev[label]
        }));
    };

    useEffect(() => {
        const selected = groups
            .filter(g => selectedGroups[g.label])
            .map(g => ({
                id: g.id,
                group: g.label,
                items: g.items
            }))

        onChange(selected);
    }, [selectedGroups, groups, onChange]);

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