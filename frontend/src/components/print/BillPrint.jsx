const API_BASE = import.meta.env.VITE_API_BASE;
import './BillPrint.css';
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { socket } from "../../socket.js";
import axios from 'axios';


function BillPrint() {
    const { bill_id } = useParams();
    const [bill, setBill] = useState(null);
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/buffet`)
            .then(res => setEnabled(res.data.status === 1));
    }, []);

    const [info, setInfo] = useState({
        name: "",
        phone: "",
        company: "",
        address: ""
    });

    useEffect(() => {
        const fetchData = async () => {
            const res = await axios.get(`${API_BASE}/api/settings/restaurant-info`);
            setInfo(res.data);
        };
        fetchData();

        socket.on("restaurant_info_updated", fetchData);

        return () => {
            socket.off("restaurant_info_updated", fetchData);
        };
    }, []);

    const [logoUrl, setLogoUrl] = useState('');
    const [imgError, setImgError] = useState(false);

    const fetchLogo = () => {
        axios.get(`${API_BASE}/api/settings/logo`)
            .then(res => {
                setLogoUrl(res.data.url + "?t=" + new Date().getTime());
                setImgError(false);
            })
            .catch(err => {
                setLogoUrl('');
                setImgError(false);
                if (err.response?.status === 404) {
                    setError('ยังไม่มีโลโก้');
                } else {
                    setError('เกิดข้อผิดพลาดในการโหลดโลโก้');
                }
            });
    };

    useEffect(() => {
        fetchLogo();

        // subscribe logo_updated event
        socket.on('logo_updated', () => {
            fetchLogo(); // auto-refresh logo from any client
        });

        // cleanup
        return () => {
            socket.off('logo_updated');
        };
    }, []);

    useEffect(() => {
        const fetchBill = () => {
            axios.get(`${API_BASE}/api/bills/${bill_id}`)
                .then(res => setBill(res.data));
        };
        fetchBill();

        const onBillUpdate = (data) => {
            if (String(data?.bill_id) === String(bill_id)) {
                fetchBill();
            }
        };

        socket.on("bills:update", onBillUpdate);

        return () => {
            socket.off("bills:update", onBillUpdate);
        };
    }, [bill_id]);

    if (!bill) return <div className='no-data-message'>Loading...</div>;

    return (
        <div className="bill-print">
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
                {logoUrl && !imgError && (
                    <img
                        src={logoUrl}
                        alt="โลโก้ร้าน"
                        style={{ width: 50, height: 50 }}
                        onError={() => setImgError(true)}
                    />
                )}
                {info.name && (
                    <div style={{ fontWeight: 'bold', fontSize: 18 }}>{info.name}</div>
                )}
                {info.phone && (
                    <div style={{ fontSize: 11 }}>โทร. {info.phone}</div>
                )}
            </div>

            <h2>ใบเสร็จรับเงิน</h2>
            {info.company && (
                <div>บริษัท: {info.company}</div>
            )}
            {info.address && (
                <div>ที่อยู่: {info.address}</div>
            )}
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
                    {bill.items &&
                        (() => {
                            const seen = new Set();
                            return bill.items
                                .filter(item => item.is_buffet_included !== 1) // กรองเมนูฟรีออก
                                .filter(item => {
                                    // สร้าง key เฉพาะของเมนู
                                    const key = `${item.menu_id}-${item.menu_name}`;
                                    if (seen.has(key)) return false;
                                    seen.add(key);
                                    return true;
                                })
                                .map(item => (
                                    <tr key={item.id}>
                                        <td>
                                            {item.menu_name}
                                            {item.choices && item.choices.length > 0 &&
                                                <div style={{ fontSize: 11, color: '#444' }}>
                                                    {item.choices.map(c => c.choice_label).join(", ")}
                                                </div>
                                            }
                                        </td>
                                        <td>{item.quantity}</td>
                                        <td style={{ textAlign: 'right' }}>
                                            {Number(item.total_price).toFixed(2)}
                                        </td>
                                    </tr>
                                ));
                        })()
                    }
                </tbody>
                <tfoot>
                    {(Number(bill.vat_percent) > 0 || Number(bill.service_charge_percent) > 0) && (
                        <tr>
                            <td colSpan={2} style={{ textAlign: 'right' }}>รวม</td>
                            <td style={{ textAlign: 'right' }}>
                                {Number(bill.subtotal_price).toFixed(2)}
                            </td>
                        </tr>
                    )}
                    {Number(bill.service_charge_percent) > 0 && (
                        <tr>
                            <td colSpan={2} style={{ textAlign: 'right' }}>ค่าบริการ({bill.service_charge_percent}%)</td>
                            <td style={{ textAlign: 'right' }}>
                                {Number(bill.service_charge_amount).toFixed(2)}
                            </td>
                        </tr>
                    )}
                    {Number(bill.vat_percent) > 0 && (
                        <tr>
                            <td colSpan={2} style={{ textAlign: 'right' }}>
                                VAT ({bill.vat_percent}%)
                            </td>
                            <td style={{ textAlign: 'right' }}>
                                {bill.vat_mode === 'include'
                                    ? (
                                        (
                                            Number(bill.total_price) * Number(bill.vat_percent) /
                                            (100 + Number(bill.vat_percent))
                                        ).toFixed(2)
                                    )
                                    : (
                                        Number(bill.vat_amount).toFixed(2)
                                    )
                                }
                            </td>
                        </tr>
                    )}
                    {bill.rounding_mode !== 'none' && (
                        <tr>
                            <td colSpan={2} style={{ textAlign: 'right' }}>ปัดเศษ</td>
                            <td style={{ textAlign: 'right' }}>
                                {Number(bill.rounding_amount ?? 0).toFixed(2)}
                            </td>
                        </tr>
                    )}
                    <tr>
                        <td colSpan={2} style={{ textAlign: 'right' }}>ยอดสุทธิ</td>
                        <td style={{ textAlign: 'right' }}>
                            {Number(bill.final_price).toFixed(2)}
                        </td>
                    </tr>
                </tfoot>
            </table>

            <hr style={{ border: 'none', borderTop: '1px dashed #bbb', margin: '6px 0' }} />

            <div style={{ fontSize: 12 }}>
                วันที่: {bill.close_at && new Date(bill.close_at).toLocaleString("th-TH", {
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