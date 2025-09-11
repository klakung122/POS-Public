const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { FaPen } from 'react-icons/fa';
import PopupInfo from './PopupInfo';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';
import { socket } from '../../../socket.js';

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
    const [imgError, setImgError] = useState(false);
    const [error, setError] = useState('');

    const fetchLogo = () => {
        axios.get(`${API_BASE}/api/settings/logo`)
            .then(res => {
                setLogoUrl(res.data.url + "?t=" + new Date().getTime());
                setImgError(false);
            })
            .catch(err => {
                setLogoUrl('');
                setImgError(false);
                if (err.response?.status === 404) {
                    setError('ยังไม่มีโลโก้');
                } else {
                    setError('เกิดข้อผิดพลาดในการโหลดโลโก้');
                }
            });
    };

    useEffect(() => {
        fetchLogo();

        // subscribe logo_updated event
        socket.on('logo_updated', () => {
            fetchLogo(); // auto-refresh logo from any client
        });

        // cleanup
        return () => {
            socket.off('logo_updated');
        };
    }, []);

    const handleChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            await alertSwal("กรุณาเลือกไฟล์", "", "warning");
            return;
        }

        const formData = new FormData();
        formData.append('logo', file);

        try {
            await axios.post(`${API_BASE}/api/settings/logo`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await alertSwal("อัปโหลดโลโก้เรียบร้อย", "", "success");
            // ***ไม่ต้อง fetchLogo();***
        } catch (err) {
            await alertSwal("อัปโหลดไม่สำเร็จ", "", "error");
        }
    };

    const handleDeleteLogo = async () => {
        try {
            await axios.delete(`${API_BASE}/api/settings/logo`);
            await alertSwal("ลบโลโก้เรียบร้อย", "", "success");
            setLogoUrl(null); // รีเซตโลโก้
            fetchLogo();      // หรือโหลดโลโก้ใหม่ (ในกรณี backend ให้ url กลับมา)
        } catch (err) {
            await alertSwal("ลบโลโก้ไม่สำเร็จ", "", "error");
        }
    };

    return (
        <>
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

            <div className="con">
                <span className='sub-head'>โลโก้ร้าน</span>

                {logoUrl && !imgError ? (
                    <img
                        src={logoUrl}
                        alt="โลโก้ร้าน"
                        style={{ width: 150, height: 150 }}
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="no-data-message img-no-data">
                        <span>ยังไม่มีโลโก้ร้าน</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <input
                        className='btn-input'
                        type="file"
                        accept="image/*"
                        name="logo"
                        onChange={handleChange}
                    />
                    <div className="btn-con con-form">
                        <button className='btn-el upload-form' type="submit">บันทึก</button>
                        <button className='btn-el delete-form' type="button" onClick={handleDeleteLogo}>ลบรูปภาพ</button>
                    </div>
                </form>
            </div>
        </>
    )
}

export default Info