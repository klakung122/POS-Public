const API_BASE = import.meta.env.VITE_API_BASE;
import './Sideber.css'
import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { BiSolidDashboard, BiSolidFoodMenu } from "react-icons/bi";
import { IoFolderOpen, IoSettingsSharp } from "react-icons/io5";
import { FaClock, FaCircleUser, FaHive } from "react-icons/fa6";
import { FaCalendarDay } from "react-icons/fa";
import { MdAnalytics } from "react-icons/md";
import { HiOutlineLogout } from "react-icons/hi";
import { socket } from '../../socket';
import axios from 'axios';

function Sidebar() {
    const navItems = [
        { icon: <BiSolidDashboard className="nav-icon" />, label: 'Dashboard', to: '/admin' },
        { icon: <IoFolderOpen className="nav-icon" />, label: 'Orders', to: '/admin/orders' },
        { icon: <FaClock className="nav-icon" />, label: 'History', to: '/admin/history' },
        { icon: <MdAnalytics className="nav-icon" />, label: 'Analytic', to: '/admin/analytic' },
        { icon: <BiSolidFoodMenu className="nav-icon" />, label: 'Menus', to: '/admin/menus' },
        { icon: <IoSettingsSharp className="nav-icon" />, label: 'Setting', to: '/admin/setting' },
    ];

    const name = localStorage.getItem("name") || "-";
    const username = localStorage.getItem("username") || "-";
    const role = localStorage.getItem("role") || "-";

    const navigate = useNavigate();

    const handleNavigate = (path) => {
        navigate(path);
    };

    const handleLogout = () => {
        localStorage.removeItem("loggedIn");
        navigate('/');
    };

    const [info, setInfo] = useState({
        name: ""
    });

    useEffect(() => {
        const fetchData = async () => {
            const res = await axios.get(`${API_BASE}/api/settings/restaurant-info`);
            setInfo(res.data);
        };
        fetchData();

        socket.on("restaurant_info_updated", fetchData);

        return () => {
            socket.off("restaurant_info_updated", fetchData);
        };
    }, []);

    return (
        <>
            <nav className='sidebar'>
                <div className="head-side">
                    <FaHive className='head-i' />
                    <div className="title-side">
                        <span>{info.name || "Pos"}</span>
                        <span>
                            {new Date().toLocaleDateString('en-GB', {
                                weekday: 'short',
                                day: '2-digit',
                                month: 'short'
                            })}
                        </span>
                    </div>
                </div>

                <div className="line" />

                <div className="user">
                    <FaCircleUser className='user-i' />
                    <div className="title-side">
                        <span>Name: {name}</span>
                        <span>ID: {username}</span>
                        <span>Role: {role}</span>
                    </div>
                </div>

                <div className="line" />

                <ul className='ul-sidebar'>
                    {navItems.map((item, index) => {
                        const isActive = location.pathname === item.to;
                        return (
                            <li key={index} className="no-select nav-item">
                                {isActive && <div className="active-indicator" />}
                                <div
                                    className={`nav-link ${isActive ? 'active' : ''}`}
                                    onClick={() => handleNavigate(item.to)}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
                <div className="line" />

                <ul className='ul-sidebar'>
                    <li>
                        <div className="no-select nav-link logout" onClick={handleLogout}>
                            <HiOutlineLogout className="nav-icon" />
                            <span>Logout</span>
                        </div>
                    </li>
                </ul>
            </nav>
        </>
    )
}

export default Sidebar