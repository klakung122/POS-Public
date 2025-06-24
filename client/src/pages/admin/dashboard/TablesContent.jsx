import React, { useState } from 'react'
import Tableic from '../../../components/svg/Tableic'

function TablesContent() {
    const [tableCount, setTableCount] = useState(12);

    return (
        <>
            <div className="con">
                <span className='sub-head'>โต๊ะ</span>
                <div className="table-con no-select">
                    {[...Array(tableCount)].map((_, index) => (
                        <div className="tables" key={index}>
                            <Tableic className='table-i' />
                            <span>{index + 1}</span>
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}

export default TablesContent