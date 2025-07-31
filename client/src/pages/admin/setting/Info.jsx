const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { FaPen } from 'react-icons/fa';
import PopupInfo from './PopupInfo';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function Info() {
    const [Popup, setPopup] = useState(false);

    const [info, setInfo] = useState({
        name: '',
        phone: '',
        company: '',
        address: '',
    });
    const [editField, setEditField] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            const res = await axios.get(`${API_BASE}/api/settings/restaurant-info`);
            setInfo(res.data);
        };
        fetchData();
    }, []);

    const [file, setFile] = useState(null);
    const [logoUrl, setLogoUrl] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        axios.get('/api/settings/logo')
            .then(res => setLogoUrl(res.data.url))
            .catch(err => {
                if (err.response?.status === 404) {
                    setError('ยังไม่มีโลโก้');
                } else {
                    setError('เกิดข้อผิดพลาดในการโหลดโลโก้');
                }
            });
    }, []);

    const handleChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return alert('กรุณาเลือกไฟล์');

        const formData = new FormData();
        formData.append('logo', file);

        try {
            await axios.post(`${API_BASE}/api/settings/logo`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('อัปโหลดโลโก้เรียบร้อย');
        } catch (err) {
            alert('อัปโหลดไม่สำเร็จ');
        }
    };

    return (
        <div className='con'>
            <span className='sub-head'>ข้อมูลร้าน</span>

            <table className="area-table">
                <thead>
                    <tr>
                        <th>ชื่อร้าน</th>
                        <th>เบอร์โทรศัพท์</th>
                        <th>ชื่อบริษัท</th>
                        <th>ที่อยู่</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className='first-child'>

                            <button type="button" className='btn-pen' onClick={() => setEditField('name')}>
                                <span>{info.name || 'Null'}</span>
                                <FaPen />
                            </button>
                        </td>
                        <td className='first-child'>

                            <button type="button" className='btn-pen' onClick={() => setEditField('phone')}>
                                <span>{info.phone || 'Null'}</span>
                                <FaPen />
                            </button>
                        </td>
                        <td className='first-child'>

                            <button type="button" className='btn-pen' onClick={() => setEditField('company')}>
                                <span>{info.company || 'Null'}</span>
                                <FaPen />
                            </button>
                        </td>
                        <td className='first-child'>

                            <button type="button" className='btn-pen' onClick={() => setEditField('address')}>
                                <span>{info.address || 'Null'}</span>
                                <FaPen />
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>

            <span className='sub-head'>โลโก้ร้าน</span>

            {logoUrl && (
                <img src={logoUrl} alt="โลโก้ร้าน" style={{ maxWidth: 150, maxHeight: 150 }} />
            )}

            <form onSubmit={handleSubmit}>
                <input
                    className='btn-input'
                    type="file"
                    accept="image/*"
                    name="logo"
                    onChange={handleChange}
                />
                <button className='btn-el upload-form' type="submit">บันทึก</button>
            </form>

            <ModalWrapper isOpen={!!editField} onClose={() => setEditField(null)}>
                <PopupInfo
                    onBack={() => setEditField(null)}
                    field={editField}
                    value={info[editField] || ''}
                    onSaved={newVal => {
                        setInfo(info => ({ ...info, [editField]: newVal }));
                        setEditField(null);
                    }}
                />
            </ModalWrapper>
        </div>
    )
}

export default Info