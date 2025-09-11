const API_BASE = import.meta.env.VITE_API_BASE;
import './Sideber.css'
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import { BiSolidDashboard, BiSolidFoodMenu } from "react-icons/bi";
import { IoFolderOpen, IoSettingsSharp } from "react-icons/io5";
import { FaClock, FaCircleUser, FaHive } from "react-icons/fa6";
import { GiHamburgerMenu } from "react-icons/gi";
import { FaCalendarDay } from "react-icons/fa";
import { MdAnalytics } from "react-icons/md";
import { HiOutlineLogout } from "react-icons/hi";
import { socket } from '../../socket.js';
import axios from '../../lib/axios.js';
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

    const [me, setMe] = useState(null);

    useEffect(() => {
        let active = true;
        axios.get('/api/me')
            .then(res => { if (active) setMe(res.data.user); })
            .catch(() => { if (active) setMe(null); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    // ✅ นิยาม role ให้มีค่าตลอด
    const role = me?.role || '-';
    const name = me?.name || '-';
    const username = me?.username || '-';

    const allowedMenu = ['Admin', 'Owner'];

    const toggleSidebar = () => setSidebarOpen(open => !open);

    const location = useLocation();
    const navigate = useNavigate();

    const [isSidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

    const handleNavigate = (path) => {
        navigate(path);
    };

    const handleLogout = async () => {
        try {
            await axios.post('/api/logout'); // server เคลียร์คุกกี้ HttpOnly ให้
        } catch (err) {
            console.error('Logout failed:', err);
        } finally {
            // redirect ออกแน่นอน ไม่ต้องมี storage แล้ว
            navigate('/');
        }
    };

    const itemRefs = useRef([]);
    const [indicatorPos, setIndicatorPos] = useState(0);

    useEffect(() => {
        const activeIndex = navItems.findIndex(item => location.pathname === item.to);
        if (activeIndex !== -1 && itemRefs.current[activeIndex]) {
            const el = itemRefs.current[activeIndex];
            setIndicatorPos(el.offsetTop + 7); // ปรับ offset ตาม css ที่มึงตั้งไว้
        }
    }, [location.pathname]);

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

                <ul className="ul-sidebar">
                    {navItems.map((item, index) => {
                        if ((item.label === 'Menus' || item.label === 'Setting') && !allowedMenu.includes(role))
                            return null;

                        const isActive = location.pathname === item.to;
                        return (
                            <li
                                key={index}
                                ref={el => (itemRefs.current[index] = el)}
                                className={`no-select nav-item ${isActive ? "active" : ""}`}
                                onClick={() => handleNavigate(item.to)}
                            >
                                <div className={`nav-link ${isActive ? "active" : ""}`}>
                                    {item.icon}
                                    <span>{item.label}</span>
                                </div>
                            </li>
                        );
                    })}
                    <div className="active-indicator" style={{ top: indicatorPos }} />
                </ul>
                <div className="line" />

                <ul className='ul-sidebar'>
                    <li className='no-select nav-item'>
                        <div className="nav-link logout" onClick={handleLogout}>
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