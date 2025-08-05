const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useState, useEffect } from 'react'
import { FaAngleLeft, FaPlus } from "react-icons/fa";
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function AddUser({ user, onBack, onSuccess }) {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [roles, setRoles] = useState([]);
    const [selectedRole, setSelectedRole] = useState(null);
    const [popup, setPopup] = useState(false);

    useEffect(() => {
        // โหลด roles
        axios.get(`${API_BASE}/api/roles`)
            .then(res => setRoles(res.data))
            .catch(() => setRoles([]));
    }, []);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setUsername(user.username || '');
            setSelectedRole(user.role_id ? roles.find(r => r.id === user.role_id) : null);
            // password ไม่ต้อง preload!
        } else {
            setName('');
            setUsername('');
            setPassword('');
            setConfirmPassword('');
            setSelectedRole(null);
        }
    }, [user, roles]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !username.trim() || (!user && (!password.trim() || !confirmPassword.trim()))) {
            await alertSwal('กรุณากรอกข้อมูลให้ครบ', '', 'warning');
            return;
        }

        if (!user && password !== confirmPassword) {
            await alertSwal('รหัสผ่านไม่ตรงกัน', '', 'warning');
            return;
        }

        if (!selectedRole) {
            await alertSwal('กรุณาเลือกตำแหน่ง', '', 'warning');
            return;
        }

        try {
            if (user) {
                // Edit mode
                await axios.put(`${API_BASE}/api/users/${user.id}`, {
                    name,
                    username,
                    password: password ? password : undefined, // ส่ง password ถ้ากรอกใหม่
                    role_id: selectedRole.id
                });
            } else {
                // Add mode
                await axios.post(`${API_BASE}/api/users`, {
                    name,
                    username,
                    password,
                    role_id: selectedRole.id
                });
            }

            await alertSwal(user ? 'แก้ไขสำเร็จ' : 'เพิ่มสำเร็จ', '', 'success');
            onSuccess && onSuccess();
            onBack && onBack();

        } catch (err) {
            await alertSwal(user ? 'แก้ไขไม่สำเร็จ' : 'เพิ่มไม่สำเร็จ', '', 'error');
        }
    };

    return (
        <>
            <div className='add'>
                <span className='sub-head'>
                    <button type="button" onClick={onBack}><FaAngleLeft /></button>
                    {user ? 'แก้ไขพนักงาน' : 'เพิ่มพนักงาน'}
                </span>

                <form onSubmit={handleSubmit}>
                    <label>ชื่อพนักงาน</label>
                    <input type="text" className="input" value={name} onChange={e => setName(e.target.value)} />

                    <label>ชื่อผู้ใช้(สำหรับเข้าสู่ระบบ)</label>
                    <input type="text" className="input" value={username} onChange={e => setUsername(e.target.value)} disabled={user} />

                    <label>รหัสผ่าน{user ? ' (ไม่กรอก = ไม่เปลี่ยน)' : ''}</label>
                    <input type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} />

                    {!user && (
                        <>
                            <label>ยืนยันรหัสผ่าน</label>
                            <input type="password" className="input" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                        </>
                    )}

                    <label>ตำแหน่งพนักงาน</label>
                    <button type="button" className='btn-input' onClick={() => setPopup(true)}>
                        {selectedRole ? selectedRole.name : 'เลือกตำแหน่งพนักงาน'}
                    </button>

                    <button type="submit" className='btn-el'>{user ? 'บันทึก' : 'เพิ่ม'}</button>
                </form>
            </div>

            <ModalWrapper isOpen={popup} onClose={() => setPopup(false)}>
                <div className="add">
                    <span className='sub-head'>เลือกตำแหน่งพนักงาน</span>
                    {roles.map(role => (
                        <label className='radio-row no-select' key={role.id}>
                            <input
                                type="radio"
                                name="role"
                                className='radio-input'
                                checked={selectedRole?.id === role.id}
                                onChange={() => setSelectedRole(role)}
                            />
                            {role.name}
                        </label>
                    ))}
                    <button type="button" className='btn-el' onClick={() => setPopup(false)}>ตกลง</button>
                </div>
            </ModalWrapper>
        </>
    );
}

export default AddUser