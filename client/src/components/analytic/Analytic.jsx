const API_BASE = import.meta.env.VITE_API_BASE;
import './Analytic.css';
import React, { useState, useRef, useEffect } from 'react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Chart from '../graph/Chart';
import PieChart from '../graph/PieChart';
import Vector from '../svg/Vector';
import HistoryDone from '../../pages/admin/history/HistoryDone';
import { FaSortUp, FaSortDown } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineFullscreen } from "react-icons/ai";

function Analytic() {
    const today = new Date();
    const [dateRange, setDateRange] = useState([today, today]);
    const [startDate, endDate] = dateRange;
    const [total, setTotal] = useState(0);
    const [todayTotal, setTodayTotal] = useState(0);
    const [yesterdayTotal, setYesterdayTotal] = useState(0);
    const [percent, setPercent] = useState(null);
    const [showPicker, setShowPicker] = useState(false);
    const pickerRef = useRef();
    const [todayBillCount, setTodayBillCount] = useState(0);
    const [yesterdayBillCount, setYesterdayBillCount] = useState(0);
    const [billPercent, setBillPercent] = useState(null);
    const [billCount, setBillCount] = useState(0);
    const isToday =
        toDateStr(startDate) === toDateStr(today) &&
        toDateStr(endDate) === toDateStr(today);

    function toDateStr(date) {
        if (!date) return "";
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function formatDateDMY(date) {
        if (!date) return "";
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    }

    // ปิดปฏิทินถ้าคลิกนอก
    useEffect(() => {
        function handleClickOutside(e) {
            if (pickerRef.current && !pickerRef.current.contains(e.target)) {
                setShowPicker(false);
            }
        }
        if (showPicker) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [showPicker]);

    useEffect(() => {
        // ถ้าเลือกแค่วันเดียว และวันนั้น = วันนี้
        const isToday =
            toDateStr(startDate) === toDateStr(today) &&
            toDateStr(endDate) === toDateStr(today);

        if (isToday) {
            const todayStr = toDateStr(today);

            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = toDateStr(yesterday);

            // Fetch รายได้วันนี้
            fetch(`${API_BASE}/api/bills?sum=true&start_date=${todayStr}&end_date=${todayStr}`)
                .then(res => res.json())
                .then(data => setTodayTotal(data.total || 0));

            // Fetch รายได้เมื่อวาน
            fetch(`${API_BASE}/api/bills?sum=true&start_date=${yesterdayStr}&end_date=${yesterdayStr}`)
                .then(res => res.json())
                .then(data => setYesterdayTotal(data.total || 0));

            // Fetch จำนวนบิลวันนี้
            fetch(`${API_BASE}/api/bills?sum=count&start_date=${todayStr}&end_date=${todayStr}`)
                .then(res => res.json())
                .then(data => setTodayBillCount(data.count || 0));

            // Fetch จำนวนบิลเมื่อวาน
            fetch(`${API_BASE}/api/bills?sum=count&start_date=${yesterdayStr}&end_date=${yesterdayStr}`)
                .then(res => res.json())
                .then(data => setYesterdayBillCount(data.count || 0));
        }
    }, [startDate, endDate]);

    useEffect(() => {
        if (startDate && endDate) {
            const startStr = toDateStr(startDate);
            const endStr = toDateStr(endDate);
            fetch(`${API_BASE}/api/bills?sum=true&start_date=${startStr}&end_date=${endStr}`)
                .then(res => res.json())
                .then(data => setTotal(data.total || 0));

            fetch(`${API_BASE}/api/bills?sum=count&start_date=${startStr}&end_date=${endStr}`)
                .then(res => res.json())
                .then(data => setBillCount(data.count || 0));
        }
    }, [startDate, endDate]);

    useEffect(() => {
        if (yesterdayBillCount > 0) {
            setBillPercent(((todayBillCount - yesterdayBillCount) / yesterdayBillCount * 100).toFixed(2));
        } else {
            setBillPercent(null);
        }
    }, [todayBillCount, yesterdayBillCount]);

    useEffect(() => {
        if (yesterdayTotal > 0) {
            setPercent(((todayTotal - yesterdayTotal) / yesterdayTotal * 100).toFixed(2));
        } else {
            setPercent(null);
        }
    }, [todayTotal, yesterdayTotal]);

    return (
        <>
            <div className="total-con">

                <div className="total">
                    <div className="prop-con">
                        <Vector className='prop-tl' />
                        <div className="title-con tl">
                            <div className="span-tl">
                                <span className='sub-head'>รายได้รวม</span>
                                <span>รายได้รวมจากทุกธุรกรรม</span>
                            </div>
                        </div>
                        <div className="main-tl tl">
                            <div className="span-tl">
                                <span className='title-tl'>
                                    {isToday
                                        ? Number(todayTotal).toLocaleString() + " บาท"
                                        : Number(total).toLocaleString() + " บาท"}
                                </span>
                                <span>
                                    {isToday
                                        ? "วันนี้"
                                        : (toDateStr(startDate) === toDateStr(endDate))
                                            ? formatDateDMY(startDate)
                                            : `จาก ${formatDateDMY(startDate)} ถึง ${formatDateDMY(endDate)}`
                                    }
                                </span>
                            </div>
                            {isToday && (
                                <div className={`percent${percent < 0 ? " down" : ""}`}>
                                    {percent < 0
                                        ? <FaSortDown />
                                        : <FaSortUp />
                                    }
                                    <span>
                                        {percent !== null ? `${Math.abs(percent)}%` : "0%"}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="total">
                    <div className="prop-con">
                        <Vector className='prop-tl' />
                        <div className="title-con tl">
                            <div className="span-tl">
                                <span className='sub-head'>ยอดบิลรวม</span>
                                <span>จำนวนบิลทั้งหมด</span>
                            </div>
                            <div className="btn-con">
                                <button
                                    className='btn-edit'
                                    onClick={() => setShowPicker(!showPicker)}
                                >
                                    <BsThreeDotsVertical />
                                </button>
                            </div>
                        </div>
                        <div className="main-tl tl">
                            <div className="span-tl">
                                <span className='title-tl'>
                                    {isToday
                                        ? Number(todayBillCount).toLocaleString() + " บิล"
                                        : Number(billCount).toLocaleString() + " บิล"}
                                </span>
                                <span>
                                    {isToday
                                        ? "วันนี้"
                                        : (toDateStr(startDate) === toDateStr(endDate))
                                            ? formatDateDMY(startDate)
                                            : `จาก ${formatDateDMY(startDate)} ถึง ${formatDateDMY(endDate)}`
                                    }
                                </span>
                            </div>
                            {isToday && (
                                <div className={`percent${billPercent < 0 ? " down" : ""}`}>
                                    {billPercent < 0
                                        ? <FaSortDown />
                                        : <FaSortUp />
                                    }
                                    <span>
                                        {billPercent !== null ? `${Math.abs(billPercent)}%` : "0%"}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                    {showPicker && (
                        <div className='no-select calendar' ref={pickerRef}>
                            <DatePicker
                                selectsRange
                                startDate={startDate}
                                endDate={endDate}
                                onChange={update => setDateRange(update)}
                                isClearable={true}
                                inline
                                showMonthDropdown
                                showYearDropdown
                                dropdownMode="select"
                                maxDate={new Date()}
                            />
                        </div>
                    )}
                </div>
            </div>

            <div className="graph-con">
                <div className="chart">
                    <div className="title-gh">
                        <div className="span-gh">
                            <span className='sub-head'>ภาพรวม</span>
                            <span>รายได้</span>
                        </div>
                    </div>
                    <div className="linechart no-select">
                        <Chart dateRange={[startDate, endDate]} />
                    </div>
                </div>
                <div className="curcle">
                    <div className="title-ce">
                        <div className="span-ce">
                            <span className='sub-head'>สินค้าที่ขาย</span>
                            <span>ที่มาของรายการซื้อขาย.</span>
                        </div>
                    </div>
                    <div className="main-ce">
                        <div className="span-ce">
                            <span className='ce-ti'>
                                {isToday
                                    ? Number(todayTotal).toLocaleString() + " บาท"
                                    : Number(total).toLocaleString() + " บาท"}
                            </span>
                            <span>
                                {isToday
                                    ? "วันนี้"
                                    : (toDateStr(startDate) === toDateStr(endDate))
                                        ? formatDateDMY(startDate)
                                        : `จาก ${formatDateDMY(startDate)} ถึง ${formatDateDMY(endDate)}`
                                }
                            </span>
                        </div>
                        {isToday && (
                            <div className={`percent${percent < 0 ? " down" : ""}`}>
                                {percent < 0
                                    ? <FaSortDown />
                                    : <FaSortUp />
                                }
                                <span>
                                    {percent !== null ? `${Math.abs(percent)}%` : "0%"}
                                </span>
                            </div>
                        )}
                    </div>
                    <div className="curclechart">
                        <PieChart dateRange={[startDate, endDate]} />
                    </div>
                </div>
            </div>

            <HistoryDone />
        </>
    )
}

export default Analytic