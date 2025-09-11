const API_BASE = import.meta.env.VITE_API_BASE;
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import axios from "axios";

function QrPrint() {
    const { order_token } = useParams();
    const qrUrl = `${window.location.origin}/order/${order_token}`;
    const [openedAt, setOpenedAt] = useState(null);

    useEffect(() => {
        axios.get(`${API_BASE}/api/table-by-token`, {
            params: { token: order_token }
        })
            .then(res => {
                setOpenedAt(res.data.opened_at);
            })
            .catch(err => {
                console.error("ไม่สามารถโหลดข้อมูลโต๊ะ:", err);
            });
    }, [order_token]);

    return (
        <div className="bill-print qr-print">
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
                {/* <img src="/logo.png" alt="LOGO" style={{ height: 48 }} /> */}
                <div style={{ fontWeight: 'bold', fontSize: 18 }}>ร้าน Example Cafe</div>
                <div style={{ fontSize: 11 }}>โทร. 08x-xxx-xxxx</div>
            </div>
            <h2>QR สั่งอาหาร</h2>

            <h2>
                เวลาเปิดโต๊ะ:{" "}
                {openedAt
                    ? new Date(openedAt).toLocaleString("th-TH", {
                        hour: '2-digit',
                        minute: '2-digit'
                    })
                    : "..."}
            </h2>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "16px 0" }}>
                <QRCodeCanvas value={qrUrl} size={200} />
            </div>
            <button className="no-print" onClick={() => window.print()} style={{ marginTop: 20 }}>
                พิมพ์ QR Code
            </button>
        </div>
    );
}

export default QrPrint;