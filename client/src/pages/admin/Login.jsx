import '../../styles/admin/Login.css'
import React, { useState, useEffect } from 'react'
import Ellipse1 from '../../components/svg/Ellipse1'
import Ellipse2 from '../../components/svg/Ellipse2'
import Ellipse3 from '../../components/svg/Ellipse3'
import axios from '../../lib/axios.js'
import { useNavigate } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        let mounted = true;
        axios.get('/api/session', { validateStatus: () => true })
            .then(res => {
                if (!mounted) return;
                if (res.data?.authenticated) navigate('/admin');
            })
            .catch(() => { })   // ไม่ต้องสนใจตอน login page
        return () => { mounted = false; };
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);
        try {
            const body = {
                username: username.trim(),
                password // ปล่อยไปตรง ๆ ไม่ต้อง trim เผื่อมีช่องว่างจริง (ปกติไม่ควร)
            };
            await axios.post('/api/login', body);
            // (ไม่ต้องแตะ storage อะไรเลย คุกกี้ถูกตั้งแล้ว)
            navigate('/admin');
        } catch (err) {
            const msg = err?.response?.data?.message || err?.response?.data?.error || "Login failed";
            setMessage(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className='login-con'>
            <Ellipse1 className='prop-bg' />
            <Ellipse2 className='prop-bg' />
            <Ellipse3 className='prop-bg' />

            <form className="form-con glass" onSubmit={handleSubmit}>
                <span>POS</span>
                {message && <p role="alert">{message}</p>}

                <div className="form">
                    <label htmlFor="username">ID</label>
                    <input
                        id="username"
                        type="text"
                        placeholder='Enter your ID'
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                        disabled={loading}
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        placeholder='Enter your password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                        disabled={loading}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in…' : 'Login'}
                    </button>
                </div>
            </form>
        </main>
    )
}

export default Login