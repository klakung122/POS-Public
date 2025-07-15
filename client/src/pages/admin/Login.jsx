import '../../styles/admin/Login.css'
import React, { useState, useEffect } from 'react'
import Ellipse1 from '../../components/svg/Ellipse1'
import Ellipse2 from '../../components/svg/Ellipse2'
import Ellipse3 from '../../components/svg/Ellipse3'
import axios from "axios";
import { useNavigate } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        if (localStorage.getItem('loggedIn') === 'true') {
            navigate('/admin');
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:5000/api/login", {
                username,
                password,
            });
            setMessage(res.data.message);
            console.log("✅ User:", res.data.user);

            localStorage.setItem("loggedIn", "true");
            localStorage.setItem('user', JSON.stringify(res.data.user));
            localStorage.setItem("username", res.data.user.username);
            localStorage.setItem("name", res.data.user.name);
            localStorage.setItem("role", res.data.user.role);

            navigate('/admin');
        } catch (err) {
            setMessage(err.response?.data?.message || "Login failed");
        }
    };

    return (
        <>
            <main className='login-con'>
                <Ellipse1 className='prop-bg' />
                <Ellipse2 className='prop-bg' />
                <Ellipse3 className='prop-bg' />
                <form className="form-con glass" onSubmit={handleSubmit}>
                    <span>POS</span>
                    {message && <p>{message}</p>}
                    <div className="form">
                        <label>ID</label>
                        <input type="text" placeholder='Enter your ID' value={username} onChange={(e) => setUsername(e.target.value)} required />
                        <label>Password</label>
                        <input type="password" placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <button type="submit">Login</button>
                    </div>
                </form>
            </main>
        </>
    )
}

export default Login