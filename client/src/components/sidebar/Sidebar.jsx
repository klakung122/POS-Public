const API_BASE = import.meta.env.VITE_API_BASE;
import './Sideber.css'
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import { BiSolidDashboard, BiSolidFoodMenu } from "react-icons/bi";
import { IoFolderOpen, IoSettingsSharp } from "react-icons/io5";
import { FaClock, FaCircleUser, FaHive } from "react-icons/fa6";
import { GiHamburgerMenu } from "react-icons/gi";
import { FaCalendarDay } from "react-icons/fa";
import { MdAnalytics } from "react-icons/md";
import { HiOutlineLogout } from "react-icons/hi";
import { socket } from '../../socket.js';
import axios from 'axios';
import { ClipLoader } from "react-spinners";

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

    const toggleSidebar = () => setSidebarOpen(open => !open);

    const location = useLocation();
    const navigate = useNavigate();

    const [isSidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

    const handleNavigate = (path) => {
        navigate(path);
    };

    const handleLogout = () => {
        localStorage.removeItem("loggedIn");
        navigate('/');
    };

    const [loading, setLoading] = useState(true);

    const [info, setInfo] = useState({
        name: ""
    });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${API_BASE}/api/settings/restaurant-info`);
                setInfo(res.data);
            } catch {
                setInfo({ name: "" });
            }
            setLoading(false);
        };
        fetchData();

        socket.on("restaurant_info_updated", fetchData);
        return () => socket.off("restaurant_info_updated", fetchData);
    }, []);

    const [logoUrl, setLogoUrl] = useState('');
    const [imgError, setImgError] = useState(false);
    const [error, setError] = useState('');

    const fetchLogo = () => {
        setLoading(true); // เริ่มโหลด
        axios.get(`${API_BASE}/api/settings/logo`)
            .then(res => {
                setLogoUrl(res.data.url + "?t=" + new Date().getTime());
                setImgError(false);
                setError('');
                setLoading(false); // โหลดเสร็จ
            })
            .catch(err => {
                setLogoUrl('');
                setImgError(false);
                setLoading(false); // โหลดเสร็จ (แม้ error)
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

    const allowedMenu = ['Admin', 'Owner'];

    return (
        <>
            <button
                className={`sidebar-hamburger${isSidebarOpen ? ' open' : ''}`}
                onClick={toggleSidebar}
                aria-label="Toggle sidebar"
            >
                <GiHamburgerMenu size={24} />
            </button>

            {isSidebarOpen && <div className="sidebar-backdrop" onClick={toggleSidebar}></div>}
            <nav className={`sidebar${isSidebarOpen ? " is-open" : ""}`}>
                <div className="head-side">
                    {loading ? (
                        <ClipLoader size={20} color="#bdbdbd" />
                    ) : logoUrl && !imgError ? (
                        <img src={logoUrl} className="head-i" alt="logo" onError={() => setImgError(true)} />
                    ) : (
                        <FaHive className="head-i" />
                    )}
                    <div className="title-side">
                        <span>{loading ? (
                            <ClipLoader size={20} color="#bdbdbd" />
                        ) : (
                            info.name || "Pos"
                        )}</span>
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
                        if (
                            (item.label === 'Menus' || item.label === 'Setting') &&
                            !allowedMenu.includes(role)
                        ) return null;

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