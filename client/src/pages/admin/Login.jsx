import '../../styles/admin/Login.css'
import React from 'react'
import Ellipse1 from '../../components/svg/Ellipse1'
import Ellipse2 from '../../components/svg/Ellipse2'
import Ellipse3 from '../../components/svg/Ellipse3'

function Login() {
    return (
        <>
            <main className='login-con'>
                <Ellipse1 className='prop-bg' />
                <Ellipse2 className='prop-bg' />
                <Ellipse3 className='prop-bg' />
                <form className="form-con glass" action="">
                    <span>POS</span>
                    <div className="form">
                        <label htmlFor="">ID</label>
                        <input type="text" placeholder='Enter your ID' />
                        <label htmlFor="">Password</label>
                        <input type="password" placeholder='Enter your password' />
                        <button type="submit">Login</button>
                    </div>
                </form>
            </main>
        </>
    )
}

export default Login