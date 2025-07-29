import React from 'react';
import Table from '../../../components/table/Table';

function Notification() {
    return (
        <div className='con'>
            <span className='sub-head'>
                แจ้งเตือน
            </span>
            <div className="alert-con">
                <div className="popalert">
                    <span>Z01</span>
                    <span className='time'>11:58</span>
                    <span>พื้นที่ :</span>
                    <span>หมายเหตุ : </span>
                    <button type="submit" className='btn-el'>เรียบร้อย</button>
                </div>
            </div>
        </div>
    )
}

export default Notification