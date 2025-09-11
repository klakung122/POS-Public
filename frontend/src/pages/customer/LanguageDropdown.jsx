import React, { useState, useRef, useEffect } from "react";
import "../../styles/customer/LanguageDropdown.css";
import { FaCaretDown } from "react-icons/fa";

export default function LanguageDropdown({ langs = [], current, onChange }) {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef();

    // ปิด dropdown ถ้ากดข้างนอก
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div className="lang-dropdown" ref={dropdownRef}>
            <button className="lang-btn" onClick={() => setOpen(v => !v)}>
                <span className="lang-label">{langs.find(l => l.code === current)?.name || current}</span>
                <span ><FaCaretDown className="lang-arrow" /></span>
            </button>
            {open && (
                <div className="lang-menu">
                    {langs.map((lang) => (
                        <div
                            key={lang.code}
                            className={`lang-item${lang.code === current ? " active" : ""}`}
                            onClick={() => {
                                onChange(lang.code);  // ส่ง code กลับไปเหมือนเดิม
                                setOpen(false);
                            }}
                        >
                            <span>{lang.name || lang.code}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}