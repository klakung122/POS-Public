import React from 'react';
import { FaCaretUp, FaCaretDown } from "react-icons/fa";

function TableSort({ columns, data, sortBy, sortDir, onSort }) {
    return (
        <div className="table-wrapper">
            <table className="styled-table">
                <thead>
                    <tr>
                        {columns.map(col => (
                            <th
                                key={col.key}
                                className="no-select table-header"
                                onClick={() => col.sortable && onSort(col.key)}
                                style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                            >
                                {col.label}
                                {col.sortable && sortBy === col.key && (
                                    <span>
                                        {sortDir === 'asc' ? <FaCaretUp style={{ color: 'gray' }} /> : <FaCaretDown style={{ color: 'gray' }} />}
                                    </span>
                                )}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, idx) => (
                        <tr key={idx} className="table-row">
                            {row.map((cell, i) => (
                                <td key={i} className="table-data">{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default TableSort