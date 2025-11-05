const API_BASE = import.meta.env.VITE_API_BASE;
import '../../../styles/admin/Setting.css';
import React, { useState, useEffect } from 'react';
import { alertSwal, confirmSwal } from '../../../utils/MySwal';
import axios from 'axios';

function Purchase() {
    const [vatenabled, setVatEnabled] = useState(false);
    const [svcenabled, setSvcEnabled] = useState(false);
    const [vatPercent, setVatPercent] = useState(0);
    const [svcPercent, setSvcPercent] = useState(0);
    const [vatMode, setVatMode] = useState('exclude'); // 'include' หรือ 'exclude'
    const [rounding, setRounding] = useState("none");

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings/svc`)
            .then(res => {
                setSvcEnabled(res.data.status === 1);
                setSvcPercent(res.data.value || 0);
            });

        axios.get(`${API_BASE}/api/settings/vat`)
            .then(res => {
                setVatEnabled(res.data.status === 1);
                setVatPercent(res.data.value || 0);
                setVatMode(res.data.mode || 'exclude');
            });

        axios.get(`${API_BASE}/api/settings/rounding`)
            .then((res) => {
                const mode = (res.data.mode || 'none').trim();
                const validModes = ['none', 'nearest', 'up', 'down'];
                if (validModes.includes(mode)) {
                    setRounding(mode);
                } else {
                    setRounding('none');
                }
            })
            .catch(() => setRounding('none'));
    }, []);

    const handleVatPercentChange = (e) => setVatPercent(Number(e.target.value));
    const handleSvcPercentChange = (e) => setSvcPercent(Number(e.target.value));
    const handleVatModeChange = (e) => {
        setVatMode(e.target.value); // 'include' หรือ 'exclude'
    };
    const handleRoundingChange = (e) => {
        setRounding(e.target.value);
    };

    const handleSave = async () => {
        try {
            await axios.post(`${API_BASE}/api/settings/vat`, {
                status: vatenabled ? 1 : 0,
                value: vatPercent,
                mode: vatMode
            });

            await axios.post(`${API_BASE}/api/settings/svc`, {
                status: svcenabled ? 1 : 0,
                value: svcPercent
            });

            await axios.post(`${API_BASE}/api/settings/rounding`, {
                status: 1,        // เปิดใช้งาน
                mode: rounding    // เช่น "up", "down"
            });

            alertSwal("บันทึกสำเร็จ", "", "success");
        } catch (e) {
            alertSwal("เกิดข้อผิดพลาด", "", "error");
        }
    };

    return (
        <div className='con'>
            <span className='sub-head'>
                การชำระเงิน
            </span>

            <div className="purchase-con">
                <div className="switch-con">
                    <span className='switch-pcs'>
                        ค่าบริการ (Service Charge)
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={svcenabled}
                                onChange={() => setSvcEnabled(!svcenabled)}
                            />
                            <span className="slider"></span>
                        </label>
                    </span>

                    {svcenabled && (
                        <div className="add">
                            <form className='pur-label'>
                                <label className='label-input'>
                                    อัตราค่าบริการ
                                    <div>
                                        <input type="number" className='input' value={svcPercent} onChange={handleSvcPercentChange} /> %
                                    </div>
                                </label>
                            </form>
                        </div>
                    )}
                </div>

                <div className="switch-con">
                    <span className='switch-pcs'>
                        ภาษี (VAT)
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={vatenabled}
                                onChange={() => setVatEnabled(!vatenabled)}
                            />
                            <span className="slider"></span>
                        </label>
                    </span>

                    {vatenabled && (
                        <div className="add">
                            <form className='pur-label'>
                                <label className='label-input'>
                                    อัตราภาษีมูลค่าเพิ่ม
                                    <div>
                                        <input type="number" className='input' value={vatPercent} onChange={handleVatPercentChange} /> %
                                    </div>
                                </label>

                                <label className='radio-row no-select'>
                                    <input type="radio" className='radio-input' value="include" checked={vatMode === 'include'} onChange={handleVatModeChange} />
                                    รวมในราคาอาหารแล้ว
                                </label>

                                <label className='radio-row no-select'>
                                    <input type="radio" className='radio-input' value="exclude" checked={vatMode === 'exclude'} onChange={handleVatModeChange} />
                                    บวกเพิ่มจากราคาอาหาร
                                </label>
                            </form>
                        </div>
                    )}
                </div>

                <span className='switch-pcs'>การปัดเศษ</span>

                <div className="add">
                    <form>
                        <label className='label-input'>
                            วิธีการปัดเศษ
                            <select value={rounding} onChange={handleRoundingChange}>
                                <option value="none">ไม่มี</option>
                                <option value="nearest">ปัดใกล้เคียง</option>
                                <option value="up">ปัดขึ้น</option>
                                <option value="down">ปัดลง</option>
                            </select>
                        </label>
                    </form>
                </div>
                <div className="btn-con">
                    <button type="button" className='btn-el' onClick={handleSave}>บันทึก</button>
                </div>
            </div>
        </div>
    )
}

export default Purchase