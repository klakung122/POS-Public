import { Navigate } from 'react-router-dom';
import useNotificationSound from './hooks/useNotificationSound.js';

export default function PrivateRoute({ children }) {
    useNotificationSound();
    const isAuthenticated = localStorage.getItem("loggedIn") === "true";
    return isAuthenticated ? children : <Navigate to="/" replace />;
}