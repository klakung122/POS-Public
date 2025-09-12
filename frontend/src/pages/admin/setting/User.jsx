const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { FaTrash, FaPen, FaPlus } from 'react-icons/fa';
import AddUser from './AddUser';
import AddRole from './AddRole';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import ModalWrapper from '../../../components/ModalWrapper';
import axios from 'axios';

function User() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [openRoleModal, setOpenRoleModal] = useState(false);
    const [editingRole, setEditingRole] = useState(null); // null = add, มี object = edit

    // เปิดเพิ่ม
    const handleAddRole = () => {
        setEditingRole(null);
        setOpenRoleModal(true);
    };

    // เปิดแก้ไข
    const handleEditRole = (role) => {
        setEditingRole(role);
        setOpenRoleModal(true);
    };

    // ปิด modal
    const handleCloseRoleModal = () => {
        setOpenRoleModal(false);
        setEditingRole(null);
    };

    const handleBack = () => {
        setIsAdding(false);
        setRefreshKey(prev => prev + 1);
    };

    const [roles, setRoles] = useState([]);

    useEffect(() => {
        axios.get(`${API_BASE}/api/roles`)
            .then(res => setRoles(res.data))
            .catch(() => setRoles([]));
    }, [refreshKey]);

    const handleDelete = async (role) => {
        const result = await confirmSwal({
            title: 'ลบตำแหน่งนี้?',
            text: `ต้องการลบ "${role.name}" ใช่ไหม?`,
            icon: 'warning',
            confirmText: 'ลบเลย',
            cancelText: 'ยกเลิก',
        });

        if (!result.isConfirmed) return;

        try {
            await axios.delete(`${API_BASE}/api/roles/${role.id}`);
            await alertSwal('ลบสำเร็จ', '', 'success');
            setRefreshKey(k => k + 1);
        } catch {
            await alertSwal('ลบไม่สำเร็จ', '', 'error');
        }
    };

    const lockedRoles = ['Admin', 'Owner'];

    const [users, setUsers] = useState([]);

    useEffect(() => {
        axios.get(`${API_BASE}/api/users`)
            .then(res => setUsers(res.data))
            .catch(() => setUsers([]));
    }, [refreshKey]); // หรือ [] ถ้าอยากโหลดครั้งเดียว, ถ้ามีเพิ่ม/ลบต้อง refreshKey

    const [openUserModal, setOpenUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const handleAddUser = () => {
        setEditingUser(null);
        setOpenUserModal(true);
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setOpenUserModal(true);
    };

    const handleUserModalBack = () => {
        setOpenUserModal(false);
        setEditingUser(null);
    };

    const handleDeleteUser = async (user) => {
        const result = await confirmSwal({
            title: 'ลบพนักงาน?',
            text: `คุณต้องการลบ "${user.name}" ใช่หรือไม่?`,
            icon: 'warning',
            confirmText: 'ลบเลย',
            cancelText: 'ยกเลิก',
        });

        if (!result.isConfirmed) return;

        try {
            await axios.delete(`${API_BASE}/api/users/${user.id}`);
            await alertSwal('ลบสำเร็จ', '', 'success');
            setRefreshKey(k => k + 1); // reload รายการผู้ใช้
        } catch (err) {
            // ถ้ามี error message จาก backend
            if (err.response?.data?.error === 'ต้องมี admin อย่างน้อย 1 คน') {
                await alertSwal('ลบไม่สำเร็จ', 'ต้องมี admin อย่างน้อย 1 คนในระบบ', 'warning');
            } else {
                await alertSwal('ลบไม่สำเร็จ', '', 'error');
            }
        }
    };

    const adminCount = users.filter(u => u.role_name === 'Admin').length;

    return (
        <>

            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>ตำแหน่ง</span>
                    <div className="btn-con">
                        <button type="button" className='btn-ps no-select' onClick={handleAddRole}>
                            <FaPlus />เพิ่มตำแหน่ง
                        </button>
                    </div>
                </div>

                <table className="area-table">
                    <thead>
                        <tr>
                            <th>ชื่อตำแหน่ง</th>
                            <th>จำนวน</th>
                            <th>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {roles.map(role => (
                            <tr key={role.id}>
                                <td><span>{role.name}</span></td>
                                <td>{role.count || 0}</td>
                                <td>
                                    <div className="btn-con">
                                        {!lockedRoles.includes(role.name) && (
                                            <>
                                                <button type="button" className='btn-pen' onClick={() => handleEditRole(role)}><FaPen /></button>
                                                <div className="line-hi" />
                                                <button type="button" className="btn-de" onClick={() => handleDelete(role)}>
                                                    <FaTrash />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>พนักงาน</span>
                    <div className="btn-con">
                        <button type="button" className='btn-ps no-select' onClick={handleAddUser}><FaPlus />เพิ่มพนักงาน</button>
                    </div>
                </div>

                <table className="area-table">
                    <thead>
                        <tr>
                            <th>ชื่อพนักงาน</th>
                            <th>ตำแหน่ง</th>
                            <th>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => {
                            const isLastAdmin = user.role_name === 'admin' && adminCount === 1;
                            return (
                                <tr key={user.id}>
                                    <td><span>{user.name}</span></td>
                                    <td>{user.role_name}</td>
                                    <td>
                                        <div className="btn-con">
                                            <button
                                                type="button"
                                                className='btn-pen'
                                                onClick={() => handleEditUser(user)}
                                            ><FaPen /></button>
                                            <div className="line-hi" />
                                            <button
                                                type="button"
                                                className="btn-de"
                                                onClick={() => handleDeleteUser(user)}
                                                disabled={isLastAdmin}
                                                title={isLastAdmin ? "ต้องมี admin อย่างน้อย 1 คน" : ""}
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            <ModalWrapper isOpen={openUserModal} onClose={handleUserModalBack}>
                <AddUser
                    user={editingUser}
                    onBack={handleUserModalBack}
                    onSuccess={() => {
                        setRefreshKey(k => k + 1);
                        handleUserModalBack();
                    }}
                />
            </ModalWrapper>

            <ModalWrapper isOpen={openRoleModal} onClose={handleCloseRoleModal}>
                <AddRole
                    role={editingRole} // ถ้า null คือเพิ่ม, ถ้ามี object คือแก้
                    onBack={handleCloseRoleModal}
                    onSuccess={() => {
                        setRefreshKey(k => k + 1);
                        handleCloseRoleModal();
                    }}
                />
            </ModalWrapper>
        </>
    )
}

export default User