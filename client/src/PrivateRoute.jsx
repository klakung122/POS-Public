import { Navigate, useLocation } from 'react-router-dom';
import useNotificationSound from './hooks/useNotificationSound.js';

export default function PrivateRoute({ children }) {
    useNotificationSound();

    const isAuthenticated = localStorage.getItem("loggedIn") === "true";
    const role = localStorage.getItem("role");
    const location = useLocation();

    // กำหนด route ที่จะกัน
    const protectedPaths = ["/admin/menus", "/admin/setting"];
    const allowedRoles = ['Admin', 'Owner'];

    // เช็คว่าหน้านี้ต้อง restrict role มั้ย
    const isProtected = protectedPaths.includes(location.pathname);

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (isProtected && !allowedRoles.includes(role)) {
        // redirect หรือ render 403 page ก็ได้
        return <Navigate to="/admin" replace />;
        // หรือ <div>403 Forbidden</div>
    }

    return children;
}