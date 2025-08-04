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
    const [isAdding, setIsAdding] = useState(false);
    const [isAddingRole, setIsAddingRole] = useState(false);

    const handleRoleBack = () => {
        setIsAddingRole(false);
        setRefreshKey(prev => prev + 1);
    };

    const handleBack = () => {
        setIsAdding(false);
        setRefreshKey(prev => prev + 1);
    };

    return (
        <>

            <div className="con">
                <div className="title-con">
                    <span className='sub-head'>ตำแหน่ง</span>
                    <div className="btn-con">
                        <button type="button" className='btn-ps no-select' onClick={() => {
                            setIsAddingRole(true);
                        }}><FaPlus />เพิ่มตำแหน่ง</button>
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
                        <tr>
                            <td>
                                <span>Name</span>

                            </td>
                            <td>Count</td>
                            <td>
                                <div className="btn-con">
                                    <button type="button" className='btn-pen'><FaPen /></button>
                                    <div className="line-hi" />
                                    <button type="button" className="btn-de">
                                        <FaTrash />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div className='con'>
                <div className="title-con">
                    <span className='sub-head'>พนักงาน</span>
                    <div className="btn-con">
                        <button type="button" className='btn-ps no-select' onClick={() => {
                            setIsAdding(true);
                        }}><FaPlus />เพิ่มพนักงาน</button>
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
                        <tr>
                            <td>
                                <span>Name</span>

                            </td>
                            <td>Role</td>
                            <td>
                                <div className="btn-con">
                                    <button type="button" className='btn-pen'><FaPen /></button>
                                    <div className="line-hi" />
                                    <button type="button" className="btn-de">
                                        <FaTrash />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <ModalWrapper isOpen={isAdding} onClose={handleBack}>
                <AddUser
                    onBack={handleBack}
                />
            </ModalWrapper>

            <ModalWrapper isOpen={isAddingRole} onClose={handleRoleBack}>
                <AddRole
                    onBack={handleRoleBack}
                />
            </ModalWrapper>
        </>
    )
}

export default User