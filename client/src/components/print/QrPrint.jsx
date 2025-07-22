import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";

function QrPrint() {
    const { order_token } = useParams();
    const qrUrl = `${window.location.origin}/order/${order_token}`;

    useEffect(() => {
        window.print();
    }, []);

    return (
        <div className="bill-print qr-print">
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
                {/* <img src="/logo.png" alt="LOGO" style={{ height: 48 }} /> */}
                <div style={{ fontWeight: 'bold', fontSize: 18 }}>ร้าน Example Cafe</div>
                <div style={{ fontSize: 11 }}>โทร. 08x-xxx-xxxx</div>
            </div>
            <h2>QR สั่งอาหาร</h2>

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