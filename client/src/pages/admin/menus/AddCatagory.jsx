const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useEffect, useState, useRef } from 'react';
import { FaAngleLeft } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import axios from 'axios';

function AddCatagory({ onBack, editId = null, defaultName = '', defaultTranslations = {} }) {
    const [nameError, setNameError] = useState(false);
    const [name, setName] = useState(defaultName);
    const [langs, setLangs] = useState([]);
    const [translations, setTranslations] = useState(defaultTranslations);
    const [multiLangMode, setMultiLangMode] = useState(false);
    const [isNameDirty, setIsNameDirty] = useState(false);

    const debounceTimer = useRef();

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

        if (name.trim()) {
            debounceTimer.current = setTimeout(async () => {
                const results = await Promise.all(
                    langs.map(async lang => {
                        const { code } = lang;
                        if (translations[code]) return { code, text: translations[code] };
                        try {
                            const res = await axios.post(`${API_BASE}/api/languages/translate`, { text: name, target: code });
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
    }, [name, langs, multiLangMode, isNameDirty]);

    useEffect(() => {
        if (!editId) return;

        axios.get(`${API_BASE}/api/categories/${editId}`)
            .then(res => {
                setName(res.data.name || '');
                setTranslations(res.data.translations || {});
                setIsNameDirty(false);
            })
            .catch(err => {
                setName('');
                setTranslations({});
                setIsNameDirty(false);
            });
    }, [editId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            setNameError(true);
            return;
        } else {
            setNameError(false);
        }

        try {
            const url = editId
                ? `${API_BASE}/api/categories/${editId}`
                : `${API_BASE}/api/categories`;

            const method = editId ? 'put' : 'post';

            // ถ้า multiLangMode ปิด ไม่ต้องส่ง translations
            let translationArr = [];
            if (multiLangMode) {
                translationArr = langs.map(lang => ({
                    lang_code: lang.code,
                    name: translations[lang.code] || '',
                }));
            }

            await axios({
                url,
                method,
                data: {
                    name,
                    translations: translationArr, // ถ้า multiLangMode = false = []
                },
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            await alertSwal(
                editId ? 'แก้ไขสำเร็จ' : 'เพิ่มหมวดหมู่สำเร็จ',
                '',
                'success'
            );
            setName('');
            setTranslations({});
            onBack();
        } catch (err) {
            console.error(err);
            await alertSwal('เกิดข้อผิดพลาด', '', 'error');
        }
    };

    const handleTranslationChange = (langCode, value) => {
        setTranslations(prev => ({
            ...prev,
            [langCode]: value,
        }));
    };

    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                {editId ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่'}
            </span>
            <form onSubmit={handleSubmit}>
                <label>ชื่อหมวดหมู่</label>
                <input
                    className={`input ${nameError ? 'input-error' : ''}`}
                    type="text"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        setIsNameDirty(true);
                        setTranslations(prev => {
                            const newObj = {};
                            langs.forEach(l => { newObj[l.code] = ''; });
                            return newObj;
                        });
                        if (nameError) setNameError(false);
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


                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    );
}

export default AddCatagory