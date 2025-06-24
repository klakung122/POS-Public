import React from 'react'
import './Table.css'

function Table({ data, headers }) {
    return (
        <>
            <div className="table-wrapper">
                <table className="styled-table">
                    <thead>
                        <tr>
                            {headers.map((header, index) => (
                                <th key={index} className="table-header">{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((rowData, index) => (
                            <tr key={index} className="table-row">
                                {rowData.map((item, i) => (
                                    <td key={i} className="table-data">{item}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default Table