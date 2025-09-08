const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useEffect, useState, useRef } from 'react';
import { FaAngleLeft, FaMinus, FaPlus } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import axios from 'axios';

function AddChoice({ onBack, editData = null, defaultTranslations = {} }) {
    const [groupName, setGroupName] = useState('');
    const [isRequired, setIsRequired] = useState(false);
    const [choiceMode, setChoiceMode] = useState('one');
    const [maxChoices, setMaxChoices] = useState(1);
    const [choices, setChoices] = useState([
        { id: Date.now(), label: '', priceMode: 'default', extraPrice: '' },
    ]);
    const [choiceErrors, setChoiceErrors] = useState([]);
    const [groupNameError, setGroupNameError] = useState(false);
    const [langs, setLangs] = useState([]);
    const [translations, setTranslations] = useState(defaultTranslations);
    const [multiLangMode, setMultiLangMode] = useState(false);
    const [isGroupNameDirty, setIsGroupNameDirty] = useState(false);

    const handleGroupNameChange = (val) => {
        setGroupName(val);
        setIsGroupNameDirty(true); // user พิมพ์แล้ว
    };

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

    const handleTranslationChange = (lang, value) => {
        setTranslations(prev => ({
            ...prev,
            [lang]: value
        }));
    };

    useEffect(() => {

        if (!multiLangMode) return;
        if (!isGroupNameDirty) return;

        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        if (groupName && groupName.trim()) {
            debounceTimer.current = setTimeout(async () => {
                const results = await Promise.all(
                    langs.map(async lang => {
                        const { code } = lang;
                        if (translations[code]) {
                            return { code, text: translations[code] };
                        }
                        try {
                            const res = await axios.post(`${API_BASE}/api/languages/translate`, { text: groupName, target: code });
                            return { code, text: res.data.translation };
                        } catch {
                            return { code, text: '' };
                        }
                    })
                );
                const newTranslations = { ...translations };
                results.forEach(({ code, text }) => {
                    if (!newTranslations[code]) newTranslations[code] = text;
                });
                setTranslations(newTranslations);
            }, 700);
        }
        // eslint-disable-next-line
    }, [groupName, langs, multiLangMode, isGroupNameDirty]);

    const createNewChoice = (langs) => ({
        id: Date.now(),
        label: '', // <-- ต้องเป็น '' (string) เสมอ!
        translations: Object.fromEntries(langs.map(l => [l.code, ''])),
        priceMode: 'default',
        extraPrice: '',
    });

    const handleIncrement = () => {
        if (choiceMode !== 'multiple') return;
        setMaxChoices(prev => Math.min(prev + 1, choices.length));
    };

    const handleDecrement = () => {
        if (maxChoices > 1) {
            setMaxChoices(prev => prev - 1);
        }
    };

    const handleChoiceChange = (id, updated) => {
        setChoices((prev) =>
            prev.map((c) => (c.id === id ? updated : c))
        );
    };

    const addChoice = () => {
        setChoices([...choices, createNewChoice(langs)]);
    };

    const removeChoice = (id) => {
        setChoices(choices.filter((c) => c.id !== id));
        if (maxChoices > 1) {
            setMaxChoices(prev => prev - 1);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedGroupName = groupName.trim();
        const trimmedChoices = choices.map(choice => ({
            ...choice,
            label: choice.label.trim()
        }));

        const validChoices = trimmedChoices.filter(choice => choice.label !== '');

        if (trimmedGroupName === '') {
            setGroupNameError(true);
        } else {
            setGroupNameError(false);
        }

        const errors = trimmedChoices.map(choice => choice.label === '');
        setChoiceErrors(errors);

        if (trimmedGroupName === '' || validChoices.length === 0) {
            await alertSwal('กรุณากรอกข้อมูลให้ครบ', '', 'warning');
            return;
        }

        const payload = {
            groupName,
            groupTranslations: translations, // object {en: ..., ja: ...}
            isRequired,
            multipleChoice: choiceMode === 'multiple',
            maxChoices: choiceMode === 'multiple' ? maxChoices : 1,
            choices: validChoices.map(({ id, label, translations, priceMode, extraPrice }) => ({
                id,
                label,              // ไทย
                translations,       // ภาษาอื่น (object)
                priceMode,
                extraPrice
            }))
        };

        try {
            const url = editData
                ? `${API_BASE}/api/choices/${editData.id}`
                : `${API_BASE}/api/choices`;

            const method = editData ? 'put' : 'post'; // axios ใช้ตัวเล็ก!

            await axios({
                url,
                method,
                data: payload,
                headers: { 'Content-Type': 'application/json' }
            });

            await alertSwal(
                editData ? 'แก้ไขกลุ่มตัวเลือกสำเร็จ' : 'เพิ่มกลุ่มตัวเลือกสำเร็จ',
                '',
                'success'
            );
            onBack();
        } catch (err) {
            console.error('❌', err);
            await alertSwal('เชื่อมต่อไม่ได้', '', 'error');
        }
    };

    useEffect(() => {
        if (editData) {
            setGroupName(editData.name);
            setIsRequired(Boolean(editData.is_required));
            setChoiceMode(editData.is_multiple ? 'multiple' : 'one');
            setMaxChoices(editData.max_choices || 1);
            setTranslations(editData.translations || {});
            setChoices(editData.choices.map(c => ({
                id: c.id,
                label: c.label,
                priceMode: c.price_mode,
                extraPrice: c.extra_price || 0,
                translations: c.translations || {}
            })));
            setIsGroupNameDirty(false);
        }
    }, [editData]);

    useEffect(() => {
        if (editData?.id) {
            axios.get(`${API_BASE}/api/choices/${editData.id}/translations`)
                .then(res => {
                    setGroupName(res.data.name);
                    setTranslations(res.data.translations || {});
                    setChoices(res.data.choices.map(c => ({
                        id: c.id,
                        label: c.label,
                        priceMode: c.priceMode,
                        extraPrice: c.extraPrice,
                        translations: c.translations || {},
                    })));
                    // set isRequired, choiceMode, maxChoices ด้วยถ้าต้องใช้
                    setIsGroupNameDirty(false);
                });
        }
    }, [editData]);


    return (
        <div className='add'>
            <span className='sub-head'>
                <button type="button" onClick={onBack}><FaAngleLeft /></button>
                {editData ? 'แก้ไขตัวเลือก' : 'เพิ่มตัวเลือก'}
            </span>
            <form onSubmit={handleSubmit}>
                <label>ชื่อตัวเลือก</label>
                <input
                    type="text"
                    className={`input ${groupNameError ? 'input-error' : ''}`}
                    value={groupName}
                    onChange={e => {
                        setGroupName(e.target.value);
                        setIsGroupNameDirty(true);

                        setTranslations(prev => {
                            const newObj = {};
                            langs.forEach(l => { newObj[l.code] = ''; });
                            return newObj;
                        });

                        if (groupNameError) setGroupNameError(false);
                    }}
                />

                {multiLangMode && langs.map(lang => (
                    <div className='form-input' key={lang.code}>
                        <label>ชื่อตัวเลือก {lang.name}</label>
                        <input
                            className='input'
                            type="text"
                            value={translations[lang.code] || ''}
                            onChange={e => handleTranslationChange(lang.code, e.target.value)}
                        />
                    </div>
                ))}

                <label className="essential no-select">
                    <span>ลูกค้าจำเป็นต้องเลือกไหม</span>
                    <label className="switch ch">
                        <input
                            type="checkbox"
                            checked={isRequired}
                            onChange={(e) => setIsRequired(e.target.checked)}
                        />
                        <span className="slider ch"></span>
                    </label>
                </label>
                <label>จำนวนช้อยส์ที่เลือกได้</label>

                <label className='radio-row no-select'>
                    <input className='radio-input'
                        type="radio"
                        name="choiceMode"
                        value="one"
                        checked={choiceMode === 'one'}
                        onChange={() => setChoiceMode('one')}
                    />
                    <div className="radio-span">
                        <span>1 ช้อยส์</span>
                    </div>
                </label>

                <label className='radio-row no-select'>
                    <input className='radio-input'
                        type="radio"
                        name="choiceMode"
                        value="multiple"
                        checked={choiceMode === 'multiple'}
                        onChange={() => setChoiceMode('multiple')}
                    />
                    <div className="radio-span">
                        <span>มากกว่า 1 แต่ไม่เกิน</span>
                        <button
                            type="button"
                            className='btn-radio'
                            onClick={handleDecrement}
                            disabled={choiceMode !== 'multiple' || maxChoices <= 1}
                        >
                            <FaMinus />
                        </button>
                        <span> {maxChoices} </span>
                        <button
                            type="button"
                            className='btn-radio'
                            onClick={handleIncrement}
                            disabled={choiceMode !== 'multiple' || maxChoices >= choices.length}
                        >
                            <FaPlus />
                        </button>
                    </div>
                </label>

                <label>ช้อยส์</label>
                <ChoiceList
                    choices={choices}
                    onChange={handleChoiceChange}
                    onRemove={removeChoice}
                    onAdd={() => addChoice(langs)}
                    choiceErrors={choiceErrors}
                    langs={langs}
                    multiLangMode={multiLangMode}
                />

                <button className='btn-el' type="submit">บันทึก</button>
            </form>
        </div>
    )
}

function ChoiceItem({ id, data, onChange, onRemove, hasError, langs = [], multiLangMode }) {
    const handleLabelChange = (val) => {
        onChange(id, {
            ...data,
            label: val,
            translations: Object.fromEntries(langs.map(l => [l.code, ''])),
        });
    };

    const handlePriceModeChange = (value) => {
        onChange(id, { ...data, priceMode: value });
    };

    const handleExtraPriceChange = (e) => {
        onChange(id, { ...data, extraPrice: parseFloat(e.target.value) || 0 });
    };

    const handleTranslationChange = (lang, val) => {
        onChange(id, {
            ...data,
            translations: { ...data.translations, [lang]: val },
        });
    };

    const debounceTimer = useRef();

    useEffect(() => {
        if (!multiLangMode) return;
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        if (data.label && data.label.trim()) {
            debounceTimer.current = setTimeout(async () => {
                const results = await Promise.all(
                    langs.map(async lang => {
                        const { code } = lang;
                        // แปลเฉพาะช่องที่ยังว่าง หรือไม่มีข้อความเท่านั้น
                        if (data.translations?.[code]) return { code, text: data.translations[code] };
                        try {
                            const res = await axios.post(`${API_BASE}/api/languages/translate`, { text: data.label, target: code });
                            return { code, text: res.data.translation };
                        } catch (e) {
                            return { code, text: '' };
                        }
                    })
                );
                // รวมผลกับของเดิม (ไม่ทับ manual)
                const newTranslations = { ...data.translations };
                results.forEach(({ code, text }) => {
                    // แปลเฉพาะช่องที่ว่างเท่านั้น
                    if (!newTranslations[code]) newTranslations[code] = text;
                });
                onChange(id, { ...data, translations: newTranslations });
            }, 700);
        }
        // eslint-disable-next-line
    }, [data.label, langs, multiLangMode]);

    return (
        <div className="choice-item">
            <div className='head-ch'>
                <div className='choice-input'>
                    <input
                        type="text"
                        placeholder="กรอกชื่อช้อยส์"
                        maxLength={100}
                        value={data.label}
                        onChange={e => handleLabelChange(e.target.value)} // handleLabelChange = (val) => onChange(id, { ...data, label: val })
                        className={hasError ? 'input-error' : ''}
                    />

                    {multiLangMode && langs.map(lang => (
                        <input
                            key={lang.code}
                            type="text"
                            placeholder={`ชื่อช้อยส์ ${lang.name}`}
                            maxLength={100}
                            value={data.translations?.[lang.code] ?? ''}
                            onChange={e => handleTranslationChange(lang.code, e.target.value)}
                            className="input"
                        />
                    ))}

                </div>
                <button type="button" onClick={onRemove}><IoClose /></button>
            </div>

            <div className='bottom-ch'>
                <label className='radio-row no-select'>
                    <input
                        type="radio"
                        name={`price-${id}`}
                        value="default"
                        checked={data.priceMode === 'default'}
                        onChange={() => handlePriceModeChange('default')}
                    />
                    <span>ราคาเท่าเดิม</span>
                </label>

                <label className='radio-row no-select'>
                    <input
                        type="radio"
                        name={`price-${id}`}
                        value="add"
                        checked={data.priceMode === 'add'}
                        onChange={() => handlePriceModeChange('add')}
                    />
                    <span>ราคาเพิ่มขึ้น</span>
                    <input
                        className='btch-input'
                        type="number"
                        value={data.extraPrice}
                        onChange={handleExtraPriceChange}
                        disabled={data.priceMode !== 'add'}
                        step="1"
                    />
                    <span>บาท</span>
                </label>
            </div>
        </div>
    );
}

function ChoiceList({ choices, onChange, onRemove, onAdd, choiceErrors = [], langs = [], multiLangMode }) {
    return (
        <>
            {choices.map((choice, index) => (
                <ChoiceItem
                    key={choice.id}
                    id={choice.id}
                    data={choice}
                    hasError={choiceErrors[index] || false}
                    onChange={onChange}
                    onRemove={() => onRemove(choice.id)}
                    langs={langs}
                    multiLangMode={multiLangMode}
                />
            ))}
            <button className='btn-choice' type="button" onClick={onAdd}>
                เพิ่มช้อยส์
            </button>
        </>
    );
}

export default AddChoice