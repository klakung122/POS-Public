// PrivateRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from './lib/axios.js';
import useNotificationSoundWebAudio from './hooks/useNotificationSound.js';

export default function PrivateRoute({ children }) {
    useNotificationSoundWebAudio(); // ติดตั้งระบบเสียง + socket listeners

    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [me, setMe] = useState(null);

    const protectedPaths = ["/admin/menus", "/admin/setting"];
    const allowedRoles = ['Admin', 'Owner'];

    useEffect(() => {
        let active = true;
        axios.get('/api/me')
            .then(res => { if (active) { setMe(res.data.user); setLoading(false); } })
            .catch(() => { if (active) { setMe(null); setLoading(false); } });
        return () => { active = false };
    }, []);

    if (loading) return null;
    if (!me) return <Navigate to="/" replace />;

    const isProtected = protectedPaths.includes(location.pathname);
    if (isProtected && !allowedRoles.includes(me.role)) {
        return <Navigate to="/admin" replace />;
    }
    return children;
}