import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './components/sidebar/Sidebar';

export default function AdminShell() {
    const location = useLocation();

    useEffect(() => {
        document.body.style.backgroundColor = '#F5F5F5';
        return () => { document.body.style.backgroundColor = ''; };
    }, [location.pathname]);

    // เงื่อนไข route ที่ไม่อยากให้มี Sidebar
    const hideSidebar = location.pathname === '/admin/orders/full';

    return (
        <>
            {!hideSidebar && <Sidebar />}
            <Outlet />
        </>
    );
}