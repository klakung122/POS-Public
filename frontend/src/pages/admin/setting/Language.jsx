const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { FaTrash, FaPen, FaPlus } from 'react-icons/fa';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';
import AddLang from './AddLang';

function Language() {
    const [LangPopup, setLangPopup] = useState(false);
    const [multiLangMode, setMultiLangMode] = useState(false);
    const [languages, setLanguages] = useState([]);
    const [refresh, setRefresh] = useState(false);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/multilang_mode`)
            .then(res => setMultiLangMode(!!Number(res.data.status))); // <<== เปลี่ยน value เป็น status
    }, []);

    const handleToggleMultiLang = async () => {
        const newStatus = !multiLangMode ? 1 : 0;
        await axios.put(`${API_BASE}/api/settings/multilang_mode`, { status: newStatus }); // <<== ส่ง status
        setMultiLangMode(!!newStatus);
    };

    const fetchLanguages = () => {
        axios.get(`${API_BASE}/api/languages`)
            .then(res => setLanguages(res.data))
            .catch(err => console.error('โหลดภาษาไม่สำเร็จ:', err));
    };

    useEffect(() => {
        fetchLanguages();
    }, [refresh]);

    // ปิดภาษา (is_active = 0)
    const handleDelete = async (code) => {
        try {
            await axios.patch(`${API_BASE}/api/languages/${code}/deactivate`);
            // อัปเดต state หลังปิดภาษา
            fetchLanguages();
        } catch (err) {
            alert('ปิดการใช้งานภาษาไม่สำเร็จ');
        }
    };

    return (
        <>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>ภาษา</span>
                    {multiLangMode && (
                        <div className="btn-con">
                            <button type="button" className='btn-ps no-select' onClick={() => setLangPopup(true)}>
                                <FaPlus />เพิ่มภาษา
                            </button>
                        </div>
                    )}
                </div>
                <span className='switch-bff'>
                    เปิด/ปิด โหมดหลายภาษา
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={multiLangMode}
                            onChange={handleToggleMultiLang}
                        />
                        <span className="slider"></span>
                    </label>
                </span>

                {multiLangMode && (
                    <table className="area-table">
                        <thead>
                            <tr>
                                <th>ภาษา</th>
                                <th>จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {languages.map(lang => (
                                <tr key={lang.code}>
                                    <td><span>{lang.name}</span></td>
                                    <td>
                                        {lang.code !== "th" && lang.code !== "en" && (
                                            <button
                                                type="button"
                                                className="btn-de"
                                                onClick={() => handleDelete(lang.code)}
                                            >
                                                <FaTrash />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>


            <ModalWrapper isOpen={LangPopup} onClose={() => setLangPopup(false)}>
                <AddLang
                    onBack={() => setLangPopup(false)}
                    onSelect={() => {
                        setLangPopup(false);
                        setRefresh(r => !r);
                    }}
                />
            </ModalWrapper>

        </>
    )
}

export default Language