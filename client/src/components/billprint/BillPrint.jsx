const API_BASE = import.meta.env.VITE_API_BASE;
import './BillPrint.css';
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function BillPrint() {
    const { bill_id } = useParams();
    const [bill, setBill] = useState(null);

    useEffect(() => {
        fetch(`${API_BASE}/api/bills/${bill_id}`)
            .then(res => res.json())
            .then(setBill);
    }, [bill_id]);

    if (!bill) return <div>Loading...</div>;

    return (
        <div className="bill-print">
            {/* เพิ่มโลโก้ ถ้ามี */}
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
                {/* <img src="/logo.png" alt="LOGO" style={{ height: 48 }} /> */}
                <div style={{ fontWeight: 'bold', fontSize: 18 }}>ร้าน Example Cafe</div>
                <div style={{ fontSize: 11 }}>โทร. 08x-xxx-xxxx</div>
            </div>

            <h2>ใบเสร็จรับเงิน</h2>
            <div>เลขที่บิล: <b>{bill.bill_name}</b></div>
            <div>โต๊ะ: {bill.table_name}</div>
            <div>พื้นที่: {bill.area_name}</div>
            <div>พนักงาน: {bill.user_name}</div>
            <hr style={{ border: 'none', borderTop: '1px dashed #bbb', margin: '6px 0' }} />

            <table>
                <thead>
                    <tr>
                        <th>เมนู</th>
                        <th>จำนวน</th>
                        <th style={{ textAlign: 'right' }}>ราคา</th>
                    </tr>
                </thead>
                <tbody>
                    {bill.items.map(item => (
                        <tr key={item.id}>
                            <td>
                                {item.menu_name}
                                {item.choices.length > 0 &&
                                    <div style={{ fontSize: 11, color: '#444' }}>
                                        {item.choices.map(c => c.choice_label).join(", ")}
                                    </div>
                                }
                            </td>
                            <td>{item.quantity}</td>
                            <td style={{ textAlign: 'right' }}>{Number(item.total_price).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <td colSpan={2} style={{ textAlign: 'right' }}>รวม</td>
                        <td style={{ textAlign: 'right' }}>{Number(bill.total_price).toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>

            <hr style={{ border: 'none', borderTop: '1px dashed #bbb', margin: '6px 0' }} />

            <div style={{ fontSize: 12 }}>วันที่: {bill.close_at && new Date(bill.close_at).toLocaleString("th-TH", {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })}
            </div>

            <div className="receipt-thanks">ขอบคุณที่ใช้บริการค่ะ</div>

            <button className="no-print" onClick={() => window.print()}>
                ปริ้นใบเสร็จ
            </button>
        </div>
    );
}

export default BillPrint;