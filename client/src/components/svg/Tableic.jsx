import React from 'react';

function Tableic({ className = "" }) {
    return (
        <svg
            width="1em" height="1em" // <<< ให้ขนาดมัน scale ตาม font-size หรือ className
            viewBox="0 0 170 170"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path d="M54.4873 15C54.4873 6.71573 61.203 0 69.4873 0H98.3335C106.618 0 113.333 6.71573 113.333 15V19.6154H54.4873V15Z" fill="currentColor" />
            <path d="M15 113.333C6.71573 113.333 0 106.618 0 98.3333L0 69.4872C0 61.2029 6.71573 54.4872 15 54.4872H19.6154L19.6154 113.333H15Z" fill="currentColor" />
            <path d="M54.4873 150.385H113.333V155C113.333 163.284 106.618 170 98.3335 170H69.4873C61.203 170 54.4873 163.284 54.4873 155V150.385Z" fill="currentColor" />
            <path d="M150.385 113.333V54.4872H155C163.284 54.4872 170 61.2029 170 69.4872V98.3334C170 106.618 163.284 113.333 155 113.333H150.385Z" fill="currentColor" />
            <rect x="19.8652" y="19.8654" width="130.269" height="130.269" rx="14.75" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="0.5" />
        </svg>
    );
}

export default Tableic;