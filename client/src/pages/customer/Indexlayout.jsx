import React from 'react'
import { Outlet, useParams } from 'react-router-dom';

function Indexlayout() {
    const { order_token } = useParams();

    return (
        <>
            <Outlet />
        </>
    )
}

export default Indexlayout